package br.cefetmg.grow.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import br.cefetmg.grow.model.TurmaEspecie;

public interface TurmaEspecieRepository extends JpaRepository<TurmaEspecie, Long> {
    List<TurmaEspecie> findByTurmaId(Long turmaId);
    Optional<TurmaEspecie> findByTurmaIdAndEspecieId(Long turmaId, Long especieId);
}
