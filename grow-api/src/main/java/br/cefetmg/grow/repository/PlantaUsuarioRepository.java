package br.cefetmg.grow.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.cefetmg.grow.model.PlantaUsuario;

public interface PlantaUsuarioRepository extends JpaRepository<PlantaUsuario, Long> {

    List<PlantaUsuario> findByUsuarioId(Long usuarioId);

    // Somente plantas cultivadas a partir de espécies cadastradas para a turma.
    @Query("select p from PlantaUsuario p where p.usuario.id = :usuarioId and p.especiePlanta.turma.id = :turmaId")
    List<PlantaUsuario> buscarPlantasDoAlunoNaTurma(
        @Param("usuarioId") Long usuarioId,
        @Param("turmaId") Long turmaId
    );

    List<PlantaUsuario> findByUsuarioIdAndFaseId(Long usuarioId, Long faseId);

    List<PlantaUsuario> findByEspeciePlantaId(Long especieId);
}