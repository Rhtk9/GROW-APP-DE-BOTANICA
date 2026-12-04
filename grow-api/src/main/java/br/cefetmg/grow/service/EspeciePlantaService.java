package br.cefetmg.grow.service;

import java.util.List;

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
import br.cefetmg.grow.repository.TurmaRepository;
import br.cefetmg.grow.repository.ProfessorTurmaRepository;
import br.cefetmg.grow.repository.UsuarioTurmaRepository;
import br.cefetmg.grow.repository.EspeciePlantaRepository;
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
        boolean eProfessorDaTurma = professorTurmaRepository.findByTurmaId(turmaId).stream()
                .anyMatch(v -> v.getUsuario() != null && usuarioId.equals(v.getUsuario().getId()));

        // O professor visualiza o que ele próprio cadastrou para esta turma.
        // Os alunos visualizam todas as plantas disponibilizadas na turma.
        List<EspeciePlanta> especies = eProfessorDaTurma
                ? especiePlantaRepository.findByTurmaIdAndUsuarioId(turmaId, usuarioId)
                : especiePlantaRepository.findByTurmaId(turmaId);

        return especies.stream().map(EspeciePlantaResponseDTO::new).toList();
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