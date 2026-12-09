package br.cefetmg.grow.service;

import java.util.List;
import java.time.LocalDate;
import java.util.ArrayList;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.cefetmg.grow.dto.EspeciePlantaRequestDTO;
import br.cefetmg.grow.dto.EspeciePlantaResponseDTO;
import br.cefetmg.grow.exception.BusinessException;
import br.cefetmg.grow.exception.ResourceNotFoundException;
import br.cefetmg.grow.model.EspeciePlanta;
import br.cefetmg.grow.model.Usuario;
import br.cefetmg.grow.model.Turma;
import br.cefetmg.grow.model.ProfessorTurma;
import br.cefetmg.grow.model.TurmaEspecie;
import br.cefetmg.grow.dto.VincularEspecieTurmaRequestDTO;
import br.cefetmg.grow.repository.TurmaRepository;
import br.cefetmg.grow.repository.ProfessorTurmaRepository;
import br.cefetmg.grow.repository.UsuarioTurmaRepository;
import br.cefetmg.grow.repository.EspeciePlantaRepository;
import br.cefetmg.grow.repository.TurmaEspecieRepository;
import br.cefetmg.grow.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EspeciePlantaService {

    private final EspeciePlantaRepository especiePlantaRepository;
    private final UsuarioRepository usuarioRepository;
    private final TurmaRepository turmaRepository;
    private final ProfessorTurmaRepository professorTurmaRepository;
    private final UsuarioTurmaRepository usuarioTurmaRepository;
    private final TurmaEspecieRepository turmaEspecieRepository;

    @Transactional(readOnly = true)
    public List<EspeciePlantaResponseDTO> listar() {
        return especiePlantaRepository.findAll().stream()
                .filter(e -> e.getTurma() == null)
                .map(EspeciePlantaResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EspeciePlantaResponseDTO> listarPublicas() {
        return especiePlantaRepository.findByPublicaTrueAndTurmaIsNull().stream()
                .map(EspeciePlantaResponseDTO::new)
                .toList();
    }

    private boolean usuarioPodeVerTurma(Long usuarioId, Long turmaId) {
        boolean professor = professorTurmaRepository.findByTurmaId(turmaId).stream()
                .anyMatch(v -> v.getUsuario() != null && usuarioId.equals(v.getUsuario().getId()));
        return professor || usuarioTurmaRepository.existsByUsuarioIdAndTurmaId(usuarioId, turmaId);
    }

    private ProfessorTurma buscarProfessorComPermissao(Long usuarioId, Long turmaId) {
        return professorTurmaRepository.findByTurmaId(turmaId).stream()
                .filter(v -> v.getUsuario() != null && usuarioId.equals(v.getUsuario().getId()))
                .filter(v -> Boolean.TRUE.equals(v.getGerenciarTarefas()) || Boolean.TRUE.equals(v.getEdicao()))
                .findFirst()
                .orElseThrow(() -> new BusinessException("Somente um professor autorizado pode gerenciar as plantas desta turma."));
    }

    @Transactional(readOnly = true)
    public List<EspeciePlantaResponseDTO> listarPorTurma(Long turmaId, Long usuarioId) {
        if (!turmaRepository.existsById(turmaId)) {
            throw new ResourceNotFoundException("Turma não encontrada. Id: " + turmaId);
        }
        if (!usuarioPodeVerTurma(usuarioId, turmaId)) {
            throw new BusinessException("Você não participa desta turma.");
        }
        // Mantém compatibilidade com espécies antigas cadastradas diretamente na turma.
        List<EspeciePlantaResponseDTO> resultado = new ArrayList<>();
        especiePlantaRepository.findByTurmaId(turmaId).stream()
                .map(EspeciePlantaResponseDTO::new).forEach(resultado::add);

        boolean professor = professorTurmaRepository.findByTurmaId(turmaId).stream()
                .anyMatch(v -> v.getUsuario() != null && usuarioId.equals(v.getUsuario().getId()));
        LocalDate hoje = LocalDate.now();
        turmaEspecieRepository.findByTurmaId(turmaId).stream()
                .filter(v -> professor || !v.getDataDisponibilidade().isAfter(hoje))
                .forEach(v -> {
                    EspeciePlantaResponseDTO dto = new EspeciePlantaResponseDTO(v.getEspecie());
                    dto.setTurmaId(turmaId);
                    dto.setDataDisponibilidade(v.getDataDisponibilidade());
                    resultado.add(dto);
                });
        return resultado;
    }

    @Transactional
    public EspeciePlantaResponseDTO vincularExistente(Long turmaId, VincularEspecieTurmaRequestDTO dto, Long usuarioId) {
        buscarProfessorComPermissao(usuarioId, turmaId);
        if (dto.getDataDisponibilidade() == null) {
            throw new BusinessException("Informe a data de disponibilidade da planta.");
        }
        Turma turma = turmaRepository.findById(turmaId)
                .orElseThrow(() -> new ResourceNotFoundException("Turma não encontrada. Id: " + turmaId));
        EspeciePlanta especie = especiePlantaRepository.findById(dto.getEspecieId())
                .orElseThrow(() -> new ResourceNotFoundException("Espécie não encontrada. Id: " + dto.getEspecieId()));
        if (especie.getTurma() != null) {
            throw new BusinessException("Escolha uma planta do catálogo geral.");
        }
        if (turmaEspecieRepository.findByTurmaIdAndEspecieId(turmaId, especie.getId()).isPresent()
                || especiePlantaRepository.existsByNomeCientificoAndTurmaId(especie.getNomeCientifico(), turmaId)) {
            throw new BusinessException("Esta planta já está vinculada a esta turma.");
        }
        TurmaEspecie vinculo = new TurmaEspecie();
        vinculo.setTurma(turma);
        vinculo.setEspecie(especie);
        vinculo.setDataDisponibilidade(dto.getDataDisponibilidade());
        turmaEspecieRepository.save(vinculo);
        EspeciePlantaResponseDTO resposta = new EspeciePlantaResponseDTO(especie);
        resposta.setTurmaId(turmaId);
        resposta.setDataDisponibilidade(dto.getDataDisponibilidade());
        return resposta;
    }

    @Transactional
    public void desvincularExistente(Long turmaId, Long especieId, Long usuarioId) {
        buscarProfessorComPermissao(usuarioId, turmaId);
        var vinculo = turmaEspecieRepository.findByTurmaIdAndEspecieId(turmaId, especieId);
        if (vinculo.isPresent()) {
            turmaEspecieRepository.delete(vinculo.get());
            return;
        }
        // Compatibilidade: plantas antigas foram gravadas diretamente com a turma na espécie.
        EspeciePlanta especie = especiePlantaRepository.findById(especieId)
                .orElseThrow(() -> new ResourceNotFoundException("Espécie não encontrada."));
        if (especie.getTurma() == null || !turmaId.equals(especie.getTurma().getId())) {
            throw new ResourceNotFoundException("Planta não vinculada a esta turma.");
        }
        especie.setTurma(null);
        especie.setPublica(false);
        especiePlantaRepository.save(especie);
    }

    @Transactional(readOnly = true)
    public EspeciePlantaResponseDTO buscarPorId(Long id) {
        EspeciePlanta especie = especiePlantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Espécie não encontrada. Id: " + id));
        if (especie.getTurma() != null) {
            throw new BusinessException("Esta planta só pode ser acessada pela página da turma.");
        }
        return new EspeciePlantaResponseDTO(especie);
    }

    @Transactional(readOnly = true)
    public List<EspeciePlantaResponseDTO> buscarPorNomePopular(String nome) {
        return especiePlantaRepository.findByNomePopularContainingIgnoreCase(nome).stream()
                .filter(e -> e.getTurma() == null)
                .map(EspeciePlantaResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EspeciePlantaResponseDTO> buscarPorNomeCientifico(String nome) {
        return especiePlantaRepository.findByNomeCientificoContainingIgnoreCase(nome).stream()
                .filter(e -> e.getTurma() == null)
                .map(EspeciePlantaResponseDTO::new)
                .toList();
    }

    @Transactional
    public EspeciePlantaResponseDTO inserir(EspeciePlantaRequestDTO dto) {
        if (dto.getTurmaId() != null) {
            if (especiePlantaRepository.existsByNomeCientificoAndTurmaId(dto.getNomeCientifico(), dto.getTurmaId())) {
                throw new BusinessException("Esta planta já foi cadastrada nesta turma.");
            }
            buscarProfessorComPermissao(dto.getUsuarioId(), dto.getTurmaId());
        } else if (especiePlantaRepository.existsByNomeCientificoAndTurmaIsNull(dto.getNomeCientifico())) {
            throw new BusinessException("Já existe uma espécie com este nome científico.");
        }

        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado. Id: " + dto.getUsuarioId()));

        EspeciePlanta especie = new EspeciePlanta();
        especie.setNomePopular(dto.getNomePopular());
        especie.setNomeCientifico(dto.getNomeCientifico());
        especie.setClassificacao(dto.getClassificacao());
        especie.setDescricao(dto.getDescricao());
        especie.setDificuldadeCultivo(dto.getDificuldadeCultivo());
        especie.setAmbiente(dto.getAmbiente());
        especie.setImagem(dto.getImagem());
        especie.setTemperatura(dto.getTemperatura());
        especie.setUmidade(dto.getUmidade());
        especie.setLuminosidade(dto.getLuminosidade());
        especie.setRaridade(dto.getRaridade());
        especie.setPublica(dto.getPublica() != null ? dto.getPublica() : false);
        especie.setUsuario(usuario);
        if (dto.getTurmaId() != null) {
            Turma turma = turmaRepository.findById(dto.getTurmaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Turma não encontrada. Id: " + dto.getTurmaId()));
            especie.setTurma(turma);
            especie.setPublica(false);
        }

        EspeciePlanta salva = especiePlantaRepository.save(especie);
        return new EspeciePlantaResponseDTO(salva);
    }

    @Transactional
    public EspeciePlantaResponseDTO atualizar(Long id, EspeciePlantaRequestDTO dto) {
        EspeciePlanta especie = especiePlantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Espécie não encontrada. Id: " + id));

        if (especie.getTurma() != null) {
            buscarProfessorComPermissao(dto.getUsuarioId(), especie.getTurma().getId());
        }
        if (!especie.getNomeCientifico().equalsIgnoreCase(dto.getNomeCientifico()) &&
                (especie.getTurma() == null
                    ? especiePlantaRepository.existsByNomeCientificoAndTurmaIsNull(dto.getNomeCientifico())
                    : especiePlantaRepository.existsByNomeCientificoAndTurmaId(dto.getNomeCientifico(), especie.getTurma().getId()))) {
            throw new BusinessException("Já existe uma espécie com este nome científico.");
        }

        especie.setNomePopular(dto.getNomePopular());
        especie.setNomeCientifico(dto.getNomeCientifico());
        especie.setClassificacao(dto.getClassificacao());
        especie.setDescricao(dto.getDescricao());
        especie.setDificuldadeCultivo(dto.getDificuldadeCultivo());
        especie.setAmbiente(dto.getAmbiente());
        especie.setTemperatura(dto.getTemperatura());
        especie.setUmidade(dto.getUmidade());
        especie.setLuminosidade(dto.getLuminosidade());
        especie.setRaridade(dto.getRaridade());
        especie.setPublica(dto.getPublica() != null ? dto.getPublica() : false);

        if (dto.getImagem() != null) {
            especie.setImagem(dto.getImagem());
        }

        if (dto.getUsuarioId() != null && !especie.getUsuario().getId().equals(dto.getUsuarioId())) {
            Usuario usuario = usuarioRepository.findById(dto.getUsuarioId())
                    .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado. Id: " + dto.getUsuarioId()));
            especie.setUsuario(usuario);
        }

        EspeciePlanta atualizada = especiePlantaRepository.save(especie);
        return new EspeciePlantaResponseDTO(atualizada);
    }

    @Transactional
    public void excluir(Long id, Long usuarioId) {
        EspeciePlanta especie = especiePlantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Espécie não encontrada. Id: " + id));
        if (especie.getTurma() != null) {
            buscarProfessorComPermissao(usuarioId, especie.getTurma().getId());
        } else if (especie.getUsuario() == null || !usuarioId.equals(especie.getUsuario().getId())) {
            throw new BusinessException("Você não tem permissão para excluir esta espécie.");
        }
        especiePlantaRepository.delete(especie);
    }
}