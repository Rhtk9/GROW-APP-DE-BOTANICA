package br.cefetmg.grow.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.cefetmg.grow.dto.InspecaoPlantaResponseDTO;
import br.cefetmg.grow.dto.PlantaUsuarioRequestDTO;
import br.cefetmg.grow.dto.PlantaUsuarioResponseDTO;
import br.cefetmg.grow.exception.ResourceNotFoundException;
import br.cefetmg.grow.model.EspeciePlanta;
import br.cefetmg.grow.model.FasePlanta;
import br.cefetmg.grow.model.PlantaUsuario;
import br.cefetmg.grow.model.Registro;
import br.cefetmg.grow.model.Usuario;
import br.cefetmg.grow.repository.EspeciePlantaRepository;
import br.cefetmg.grow.repository.FasePlantaRepository;
import br.cefetmg.grow.repository.PlantaUsuarioRepository;
import br.cefetmg.grow.repository.RegistroRepository;
import br.cefetmg.grow.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PlantaUsuarioService {

    private static final int DIAS_ATE_PRIMEIRA_PRAGA = 7;
    private static final int DIAS_PARA_NOVA_PRAGA = 14;
    private static final int DANO_DIARIO_PRAGA = 2;
    private static final String PRAGA_PULGOES = "PULGOES";

    private final PlantaUsuarioRepository plantaRepository;
    private final UsuarioRepository usuarioRepository;
    private final EspeciePlantaRepository especieRepository;
    private final FasePlantaRepository faseRepository;
    private final RegistroRepository registroRepository;

    @Transactional
    public List<PlantaUsuarioResponseDTO> listarTodos() {
        List<PlantaUsuario> plantas = plantaRepository.findAll();
        plantas.forEach(planta -> {
            recalcularEstado(planta);
            atualizarPraga(planta);
        });
        return plantas.stream()
                .map(PlantaUsuarioResponseDTO::new)
                .toList();
    }

    @Transactional
    public List<PlantaUsuarioResponseDTO> listarPorUsuario(Long usuarioId) {
        List<PlantaUsuario> plantas = plantaRepository.findByUsuarioId(usuarioId);
        plantas.forEach(planta -> {
            recalcularEstado(planta);
            atualizarPraga(planta);
        });
        return plantas.stream()
                .map(PlantaUsuarioResponseDTO::new)
                .toList();
    }

    @Transactional
    public PlantaUsuarioResponseDTO buscarPorId(Long id) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));
        recalcularEstado(planta);
        atualizarPraga(planta);
        return new PlantaUsuarioResponseDTO(planta);
    }

    @Transactional
    public PlantaUsuarioResponseDTO criar(PlantaUsuarioRequestDTO dto) {
        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado. Id: " + dto.getUsuarioId()));

        EspeciePlanta especie = especieRepository.findById(dto.getEspecieId())
                .orElseThrow(() -> new ResourceNotFoundException("Espécie não encontrada. Id: " + dto.getEspecieId()));

        FasePlanta fase = faseRepository.findById(dto.getFaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Fase não encontrada. Id: " + dto.getFaseId()));

        PlantaUsuario planta = new PlantaUsuario();
        planta.setApelido(dto.getApelido());
        planta.setUsuario(usuario);
        planta.setEspeciePlanta(especie);
        planta.setFase(fase);

        planta.setDataCriacao(LocalDate.now());
        planta.setUltimaAlteracao(LocalDate.now());
        planta.setUltimaAtualizacao(LocalDateTime.now());
        planta.setProximaPragaEm(LocalDateTime.now().plusDays(DIAS_ATE_PRIMEIRA_PRAGA));

        planta.setXpAtual(0);
        planta.setNivel(1);
        planta.setFelicidade(100);
        planta.setSaude(100);

        // Padrões iniciais corretos
        planta.setAguaAtual(60);
        planta.setNutrientesAtual(70);
        planta.setLuzAtual(30);
        planta.setEstresse(0);
        planta.setPosicaoAtual("MEIA_SOMBRA");

        PlantaUsuario salvo = plantaRepository.save(planta);
        return new PlantaUsuarioResponseDTO(salvo);
    }

    @Transactional
    public PlantaUsuarioResponseDTO atualizar(Long id, PlantaUsuarioRequestDTO dto) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        if (dto.getApelido() != null) {
            planta.setApelido(dto.getApelido());
        }
        if (dto.getFaseId() != null) {
            FasePlanta fase = faseRepository.findById(dto.getFaseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Fase não encontrada. Id: " + dto.getFaseId()));
            planta.setFase(fase);
        }

        planta.setUltimaAlteracao(LocalDate.now());
        planta.setUltimaAtualizacao(LocalDateTime.now());

        return new PlantaUsuarioResponseDTO(plantaRepository.save(planta));
    }

    @Transactional
    public InspecaoPlantaResponseDTO observar(Long id) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        recalcularEstado(planta);
        atualizarPraga(planta);

        LocalDateTime agora = LocalDateTime.now();
        int saude = planta.getSaude();
        boolean pragaEncontrada = PRAGA_PULGOES.equals(planta.getPragaAtual());
        planta.setUltimaInspecaoPraga(agora);
        planta.setUltimaAlteracao(LocalDate.now());

        Registro registro = new Registro();
        registro.setPlantaUsuario(planta);
        registro.setDataRegistro(agora);
        registro.setTipoAcao("OBSERVAR");
        registro.setValorAnterior(saude);
        registro.setValorNovo(saude);
        registro.setXpRecebido(0);
        registro.setObservacao(pragaEncontrada
                ? "Inspeção encontrou sinais compatíveis com pulgões."
                : "Inspeção sem sinais de pulgões.");
        registroRepository.save(registro);
        plantaRepository.save(planta);

        InspecaoPlantaResponseDTO resposta = new InspecaoPlantaResponseDTO();
        resposta.setPlantaId(planta.getId());
        resposta.setSaude(saude);
        resposta.setPragaEncontrada(pragaEncontrada);
        resposta.setPragaNome(pragaEncontrada ? "Pulgões" : null);
        resposta.setSintomas(pragaEncontrada
                ? "Pequenos insetos agrupados em brotos novos e folhas; também podem aparecer folhas enroladas ou pegajosas."
                : null);
        resposta.setMensagem(pragaEncontrada
                ? "Foram encontrados sinais compatíveis com pulgões. Sem tratamento, a saúde diminui gradualmente."
                : saude <= 0
                        ? "A planta morreu. A inspeção não encontrou sinais de pulgões."
                        : "Nenhum sinal de pulgões foi encontrado nesta inspeção.");
        resposta.setPodeTratar(pragaEncontrada && saude > 0);
        resposta.setTratamentoAplicado(false);
        resposta.setInspecionadoEm(agora);
        return resposta;
    }

    @Transactional
    public PlantaUsuarioResponseDTO tratarPraga(Long id) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        validarPlantaViva(planta);
        if (!PRAGA_PULGOES.equals(planta.getPragaAtual())) {
            throw new IllegalStateException("Nenhum sinal de pulgões foi encontrado para tratar.");
        }
        if (planta.getInicioPraga() == null
                || planta.getUltimaInspecaoPraga() == null
                || planta.getUltimaInspecaoPraga().isBefore(planta.getInicioPraga())) {
            throw new IllegalStateException("Observe a planta e identifique a praga antes de aplicar o tratamento.");
        }

        LocalDateTime agora = LocalDateTime.now();
        int saude = planta.getSaude();
        planta.setPragaAtual(null);
        planta.setInicioPraga(null);
        planta.setUltimoDanoPraga(null);
        planta.setUltimaInspecaoPraga(null);
        planta.setProximaPragaEm(agora.plusDays(DIAS_PARA_NOVA_PRAGA));
        planta.setUltimaAlteracao(LocalDate.now());

        Registro registro = new Registro();
        registro.setPlantaUsuario(planta);
        registro.setDataRegistro(agora);
        registro.setTipoAcao("TRATAR_PRAGA");
        registro.setValorAnterior(saude);
        registro.setValorNovo(saude);
        registro.setXpRecebido(0);
        registro.setObservacao("Tratamento contra pulgões aplicado; observar novamente.");
        registroRepository.save(registro);

        return new PlantaUsuarioResponseDTO(plantaRepository.save(planta));
    }

    @Transactional
    public PlantaUsuarioResponseDTO atualizarStatus(
            Long id, 
            Integer felicidade, 
            Integer saude, 
            Integer aguaAtual, 
            Integer nutrientesAtual, 
            Integer luzAtual, 
            Integer estresse) {
        
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        recalcularEstado(planta);

        if (felicidade != null) planta.setFelicidade(Math.max(0, Math.min(100, felicidade)));
        if (saude != null) planta.setSaude(Math.max(0, Math.min(100, saude)));
        if (aguaAtual != null) planta.setAguaAtual(Math.max(0, Math.min(100, aguaAtual)));
        if (nutrientesAtual != null) planta.setNutrientesAtual(Math.max(0, Math.min(100, nutrientesAtual)));
        if (luzAtual != null) planta.setLuzAtual(Math.max(0, Math.min(100, luzAtual)));
        if (estresse != null) planta.setEstresse(Math.max(0, Math.min(100, estresse)));

        planta.setUltimaAlteracao(LocalDate.now());
        planta.setUltimaAtualizacao(LocalDateTime.now());

        return new PlantaUsuarioResponseDTO(plantaRepository.save(planta));
    }

    @Transactional
    public PlantaUsuarioResponseDTO alterarPosicao(Long id, String novaPosicao) {
        return mover(id, novaPosicao);
    }

    @Transactional
    public PlantaUsuarioResponseDTO regar(Long id) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        validarPlantaViva(planta);
        recalcularEstado(planta);

        LocalDateTime agora = LocalDateTime.now();
        int aguaAnterior = planta.getAguaAtual();
        if (aguaAnterior >= 100) {
            throw new IllegalStateException("O solo já está no nível máximo de umidade.");
        }
        int novaAgua = Math.min(100, aguaAnterior + 10);
        int xpRecebido = Math.max(1, (novaAgua - aguaAnterior) * 10 / 45);
        
        planta.setAguaAtual(novaAgua);
        planta.setUltimaRega(agora);
        planta.setUltimaAlteracao(LocalDate.now());
        planta.setUltimaAtualizacao(agora);

        criarRegistro(planta, "REGAR", aguaAnterior, novaAgua, xpRecebido);

        return new PlantaUsuarioResponseDTO(plantaRepository.save(planta));
    }

    @Transactional
    public PlantaUsuarioResponseDTO adubar(Long id) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        validarPlantaViva(planta);
        recalcularEstado(planta);

        LocalDateTime agora = LocalDateTime.now();
        int adubacoesMes = (planta.getFase() != null && planta.getFase().getNecessidadeFase() != null)
                ? planta.getFase().getNecessidadeFase().getAdubacoesPorMes() : 4;
        
        long horasCooldown = Math.max(24, 720 / Math.max(1, adubacoesMes));

        if (planta.getUltimaAdubacao() != null && planta.getUltimaAdubacao().plusHours(horasCooldown).isAfter(agora)) {
            throw new IllegalStateException("Cooldown de adubação ainda ativo.");
        }

        int nutrientesAnterior = planta.getNutrientesAtual();
        int novosNutrientes = Math.min(100, nutrientesAnterior + 60);

        planta.setNutrientesAtual(novosNutrientes);
        planta.setUltimaAdubacao(agora);
        planta.setUltimaAlteracao(LocalDate.now());
        planta.setUltimaAtualizacao(agora);

        criarRegistro(planta, "ADUBAR", nutrientesAnterior, novosNutrientes, 25);

        return new PlantaUsuarioResponseDTO(plantaRepository.save(planta));
    }

    @Transactional
    public PlantaUsuarioResponseDTO mover(Long id, String novaPosicao) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        validarPlantaViva(planta);
        recalcularEstado(planta);

        planta.setPosicaoAtual(novaPosicao);
        planta.setUltimaAlteracao(LocalDate.now());
        planta.setUltimaAtualizacao(LocalDateTime.now());

        criarRegistro(planta, "MOVER", 0, 0, 5);

        return new PlantaUsuarioResponseDTO(plantaRepository.save(planta));
    }

    @Transactional
    public PlantaUsuarioResponseDTO replantar(Long id) {
        PlantaUsuario planta = plantaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id));

        validarPlantaViva(planta);
        recalcularEstado(planta);

        int saudeAnterior = planta.getSaude();
        int novaSaude = Math.max(0, saudeAnterior - 35);
        LocalDateTime agora = LocalDateTime.now();

        planta.setSaude(novaSaude);
        planta.setAguaAtual(60);
        planta.setNutrientesAtual(60);
        planta.setUltimaAlteracao(LocalDate.now());
        planta.setUltimaAtualizacao(agora);

        Registro registro = new Registro();
        registro.setPlantaUsuario(planta);
        registro.setDataRegistro(agora);
        registro.setTipoAcao("REPLANTAR");
        registro.setValorAnterior(saudeAnterior);
        registro.setValorNovo(novaSaude);
        registro.setXpRecebido(0);
        registro.setAguaPlanta(60);
        registro.setNutrientes(60);
        registro.setObservacao("Replantada em outro solo; umidade e nutrientes redefinidos para 60%.");
        registroRepository.save(registro);

        return new PlantaUsuarioResponseDTO(plantaRepository.save(planta));
    }

    @Transactional
    public void excluir(Long id) {
        if (!plantaRepository.existsById(id)) {
            throw new ResourceNotFoundException("Planta do usuário não encontrada. Id: " + id);
        }
        plantaRepository.deleteById(id);
    }

    private void validarPlantaViva(PlantaUsuario planta) {
        if (planta.getSaude() <= 0) {
            throw new IllegalStateException("Esta planta morreu e não pode mais receber cuidados.");
        }
    }

    private void recalcularEstado(PlantaUsuario planta) {
        LocalDateTime agora = LocalDateTime.now();
        LocalDateTime ultima = planta.getUltimaAtualizacao() != null ? planta.getUltimaAtualizacao() : planta.getDataCriacao().atStartOfDay();
        
        long horasPassadas = ChronoUnit.HOURS.between(ultima, agora);
        if (horasPassadas <= 0) return;

        int perdaAgua = (int) (horasPassadas * 2); 
        int perdaNutrientes = (int) (horasPassadas * 1);

        planta.setAguaAtual(Math.max(0, planta.getAguaAtual() - perdaAgua));
        planta.setNutrientesAtual(Math.max(0, planta.getNutrientesAtual() - perdaNutrientes));
        
        planta.setUltimaAtualizacao(agora);
        plantaRepository.save(planta);
    }

    private void atualizarPraga(PlantaUsuario planta) {
        if (planta.getSaude() <= 0) return;

        LocalDateTime agora = LocalDateTime.now();
        if (planta.getProximaPragaEm() == null) {
            planta.setProximaPragaEm(agora.plusDays(DIAS_ATE_PRIMEIRA_PRAGA));
            plantaRepository.save(planta);
            return;
        }

        if (planta.getPragaAtual() == null && !planta.getProximaPragaEm().isAfter(agora)) {
            planta.setPragaAtual(PRAGA_PULGOES);
            planta.setInicioPraga(planta.getProximaPragaEm());
            planta.setUltimoDanoPraga(planta.getProximaPragaEm());
        }

        if (planta.getPragaAtual() == null) return;

        LocalDateTime ultimoDano = planta.getUltimoDanoPraga() != null
                ? planta.getUltimoDanoPraga()
                : planta.getInicioPraga();
        if (ultimoDano == null) return;

        long diasPassados = ChronoUnit.DAYS.between(ultimoDano, agora);
        if (diasPassados <= 0) return;

        int dano = (int) Math.min(planta.getSaude(), diasPassados * DANO_DIARIO_PRAGA);
        planta.setSaude(Math.max(0, planta.getSaude() - dano));
        planta.setUltimoDanoPraga(ultimoDano.plusDays(diasPassados));
        planta.setUltimaAlteracao(LocalDate.now());
        plantaRepository.save(planta);
    }

    private void criarRegistro(PlantaUsuario planta, String tipoAcao, int valorAnterior, int valorNovo, int xp) {
        Registro registro = new Registro();
        registro.setPlantaUsuario(planta);
        registro.setDataRegistro(LocalDateTime.now()); // Corrigido para setDataRegistro
        registro.setTipoAcao(tipoAcao);
        registro.setValorAnterior(valorAnterior);
        registro.setValorNovo(valorNovo);
        registro.setXpRecebido(xp);
        registroRepository.save(registro);
        
        planta.setXpAtual((planta.getXpAtual() != null ? planta.getXpAtual() : 0) + xp);
    }
}