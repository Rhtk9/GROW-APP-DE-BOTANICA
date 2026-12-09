package br.cefetmg.grow.model;

import java.time.LocalDate;
import org.hibernate.annotations.CreationTimestamp;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "TbTurmaEspecie", uniqueConstraints = @UniqueConstraint(columnNames = {"TbTurma_CdTurma", "TbEspecie_CdEspecie"}))
@Getter @Setter @NoArgsConstructor
public class TurmaEspecie {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CdTurmaEspecie")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "TbTurma_CdTurma", nullable = false)
    private Turma turma;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "TbEspecie_CdEspecie", nullable = false)
    private EspeciePlanta especie;

    @Column(name = "DtDisponibilidade", nullable = false)
    private LocalDate dataDisponibilidade;

    @CreationTimestamp
    @Column(name = "DtVinculo", nullable = false, updatable = false)
    private LocalDate dataVinculo;
}
