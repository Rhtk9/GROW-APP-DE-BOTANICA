package br.cefetmg.grow.service;

import java.util.List;
import java.util.Objects;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.cefetmg.grow.dto.AlunoAcompanhamentoDTO;
import br.cefetmg.grow.dto.PlantaAcompanhamentoDTO;
import br.cefetmg.grow.dto.RegistroResponseDTO;
import br.cefetmg.grow.exception.ResourceNotFoundException;
import br.cefetmg.grow.model.Usuario;
import br.cefetmg.grow.model.UsuarioTurma;
import br.cefetmg.grow.repository.PlantaUsuarioRepository;
import br.cefetmg.grow.repository.ProfessorTurmaRepository;
import br.cefetmg.grow.repository.RegistroRepository;
import br.cefetmg.grow.repository.TurmaRepository;
import br.cefetmg.grow.repository.UsuarioTurmaRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AcompanhamentoTurmaService {
    private final TurmaRepository turmaRepository;
    private final ProfessorTurmaRepository professorTurmaRepository;
    private final UsuarioTurmaRepository usuarioTurmaRepository;
    private final PlantaUsuarioRepository plantaRepository;
    private final RegistroRepository registroRepository;

    @Transactional(readOnly = true)
    public List<AlunoAcompanhamentoDTO> listar(Long turmaId, Usuario professor) {
        if (!turmaRepository.existsById(turmaId)) {
            throw new ResourceNotFoundException("Turma não encontrada. Id: " + turmaId);
        }
        // O vínculo na TbProfessorTurma é a autorização. Não exigimos que
        // o perfil esteja preenchido exatamente como PROFESSOR no objeto JWT.
        if (professor == null || professor.getId() == null
                || !professorTurmaRepository.existsByUsuarioIdAndTurmaId(professor.getId(), turmaId)) {
            throw new AccessDeniedException("Você não tem acesso ao acompanhamento desta turma.");
        }

        return usuarioTurmaRepository.findByTurmaIdAndAtivoTrue(turmaId).stream()
            .map(UsuarioTurma::getUsuario)
            .filter(Objects::nonNull)
            .distinct()
            .map(aluno -> {
                // Importante: não lista todas as plantas pessoais do aluno.
                // Só entram as plantas cuja espécie foi cadastrada para ESTA turma.
                List<PlantaAcompanhamentoDTO> plantas = plantaRepository
                    .buscarPlantasDoAlunoNaTurma(aluno.getId(), turmaId).stream()
                    .map(planta -> {
                        List<RegistroResponseDTO> registros = registroRepository
                            .findByPlantaUsuarioIdOrderByDataRegistroDesc(planta.getId()).stream()
                            .map(RegistroResponseDTO::new).toList();
                        return new PlantaAcompanhamentoDTO(planta, registros);
                    }).toList();
                return new AlunoAcompanhamentoDTO(aluno, plantas);
            }).toList();
    }
}
