package br.cefetmg.grow.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import br.cefetmg.grow.model.Perfil;
import br.cefetmg.grow.model.Usuario;
import br.cefetmg.grow.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UsuarioRepository usuarioRepository;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        String method = request.getMethod();
        return "OPTIONS".equalsIgnoreCase(method)
            || path.startsWith("/api/auth/")
            || path.startsWith("/v3/api-docs")
            || path.startsWith("/swagger-ui");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            try {
                if (jwtUtil.tokenValido(token)) {
                    String email = jwtUtil.extrairEmail(token);
                    Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
                    if (usuario != null) {
                        Perfil perfil = usuario.getPerfil() != null ? usuario.getPerfil() : Perfil.ALUNO;
                        List<SimpleGrantedAuthority> authorities = List.of(
                            new SimpleGrantedAuthority("ROLE_" + perfil.name())
                        );
                        UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(usuario, null, authorities);
                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        System.out.println(">>> [JWT SUCCESS] Usuario autenticado: " + email);
                    } else {
                        System.out.println(">>> [JWT ERROR] Usuario não encontrado para o e-mail: " + email);
                    }
                } else {
                    System.out.println(">>> [JWT ERROR] Token inválido ou expirado.");
                }
            } catch (Exception e) {
                SecurityContextHolder.clearContext();
                System.out.println(">>> [JWT ERROR] Falha ao validar token: " + e.getMessage());
            }
        } else {
            System.out.println(">>> [JWT WARN] Cabeçalho Authorization: Bearer não encontrado.");
        }

        chain.doFilter(request, response);
    }
}
