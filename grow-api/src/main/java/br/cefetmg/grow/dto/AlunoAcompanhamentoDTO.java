package br.cefetmg.grow.dto;

import java.util.List;
import br.cefetmg.grow.model.Usuario;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter @NoArgsConstructor
public class AlunoAcompanhamentoDTO {
    private Long alunoId;
    private String alunoNome;
    private String alunoImagem;
    private List<PlantaAcompanhamentoDTO> plantas;

    public AlunoAcompanhamentoDTO(Usuario aluno, List<PlantaAcompanhamentoDTO> plantas) {
        this.alunoId = aluno.getId();
        this.alunoNome = aluno.getNome();
        this.alunoImagem = aluno.getImagem();
        this.plantas = plantas;
    }
}
