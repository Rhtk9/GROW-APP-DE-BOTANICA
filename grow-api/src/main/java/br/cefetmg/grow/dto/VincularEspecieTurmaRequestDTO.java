package br.cefetmg.grow.dto;

import java.time.LocalDate;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class VincularEspecieTurmaRequestDTO {
    @NotNull private Long especieId;
    @NotNull private LocalDate dataDisponibilidade;
}
