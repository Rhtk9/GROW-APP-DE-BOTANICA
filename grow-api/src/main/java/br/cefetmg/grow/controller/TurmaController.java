package br.cefetmg.grow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.cefetmg.grow.dto.TurmaRequestDTO;
import br.cefetmg.grow.dto.AlunoAcompanhamentoDTO;
import br.cefetmg.grow.service.AcompanhamentoTurmaService;
import br.cefetmg.grow.dto.TurmaResponseDTO;
import br.cefetmg.grow.model.Usuario;
import br.cefetmg.grow.service.TurmaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/turmas")
@RequiredArgsConstructor
public class TurmaController {

    private final TurmaService turmaService;
    private final AcompanhamentoTurmaService acompanhamentoTurmaService;

    @GetMapping
    public ResponseEntity<List<TurmaResponseDTO>> listarTodas() {
        return ResponseEntity.ok(turmaService.listarTodas());
    }

    @GetMapping("/disciplina/{disciplinaId}")
    public ResponseEntity<List<TurmaResponseDTO>> listarPorDisciplina(@PathVariable Long disciplinaId) {
        return ResponseEntity.ok(turmaService.listarPorDisciplina(disciplinaId));
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<TurmaResponseDTO>> listarPorUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(turmaService.listarPorUsuario(usuarioId));
    }

    @GetMapping("/minhas")
    public ResponseEntity<List<TurmaResponseDTO>> minhas(@AuthenticationPrincipal Usuario usuario) {
        return ResponseEntity.ok(turmaService.listarPorUsuario(usuario.getId()));
    }

    @GetMapping("/{id}/acompanhamento")
    public ResponseEntity<List<AlunoAcompanhamentoDTO>> acompanhamento(
            @AuthenticationPrincipal Usuario usuario, @PathVariable Long id) {
        return ResponseEntity.ok(acompanhamentoTurmaService.listar(id, usuario));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TurmaResponseDTO> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(turmaService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<TurmaResponseDTO> criar(@AuthenticationPrincipal Usuario usuario,
            @Valid @RequestBody TurmaRequestDTO dto) {
        dto.setUsuarioId(usuario.getId());
        TurmaResponseDTO criada = turmaService.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TurmaResponseDTO> atualizar(@AuthenticationPrincipal Usuario usuario,
            @PathVariable Long id, @Valid @RequestBody TurmaRequestDTO dto) {
        dto.setUsuarioId(usuario.getId());
        return ResponseEntity.ok(turmaService.atualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@AuthenticationPrincipal Usuario usuario, @PathVariable Long id) {
        turmaService.excluir(id, usuario.getId());
        return ResponseEntity.noContent().build();
    }
}
