package br.cefetmg.grow.dto;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class InspecaoPlantaResponseDTO {

    @Schema(description = "ID da planta inspecionada")
    private Long plantaId;

    @Schema(description = "Saúde atual da planta")
    private Integer saude;

    @Schema(description = "Indica se foram encontrados sinais da praga simulada")
    private boolean pragaEncontrada;

    @Schema(description = "Nome da praga encontrada")
    private String pragaNome;

    @Schema(description = "Descrição dos sinais encontrados")
    private String sintomas;

    @Schema(description = "Resultado da inspeção")
    private String mensagem;

    @Schema(description = "Indica se a planta pode receber tratamento")
    private boolean podeTratar;

    @Schema(description = "Indica se o tratamento já foi aplicado nesta inspeção")
    private boolean tratamentoAplicado;

    @Schema(description = "Data e hora da inspeção")
    private LocalDateTime inspecionadoEm;
}
