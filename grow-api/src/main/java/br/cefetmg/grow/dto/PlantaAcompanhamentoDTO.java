package br.cefetmg.grow.dto;

import java.util.List;
import br.cefetmg.grow.model.PlantaUsuario;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter @NoArgsConstructor
public class PlantaAcompanhamentoDTO {
    private PlantaUsuarioResponseDTO planta;
    private List<RegistroResponseDTO> registros;

    public PlantaAcompanhamentoDTO(PlantaUsuario planta, List<RegistroResponseDTO> registros) {
        this.planta = new PlantaUsuarioResponseDTO(planta);
        this.registros = registros;
    }
}
