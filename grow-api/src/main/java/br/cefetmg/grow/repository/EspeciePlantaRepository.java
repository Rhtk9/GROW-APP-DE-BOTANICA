package br.cefetmg.grow.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.cefetmg.grow.model.EspeciePlanta;

public interface EspeciePlantaRepository extends JpaRepository<EspeciePlanta, Long> {

    boolean existsByNomeCientifico(String nomeCientifico);

    List<EspeciePlanta> findByNomePopularContainingIgnoreCase(String nomePopular);

    List<EspeciePlanta> findByNomeCientificoContainingIgnoreCase(String nomeCientifico);

    List<EspeciePlanta> findByPublicaTrueAndTurmaIsNull();

    List<EspeciePlanta> findByTurmaId(Long turmaId);

    List<EspeciePlanta> findByTurmaIdAndUsuarioId(Long turmaId, Long usuarioId);

    boolean existsByNomeCientificoAndTurmaId(String nomeCientifico, Long turmaId);

    boolean existsByNomeCientificoAndTurmaIsNull(String nomeCientifico);
}