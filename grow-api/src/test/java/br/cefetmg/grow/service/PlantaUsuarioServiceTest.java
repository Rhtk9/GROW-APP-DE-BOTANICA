package br.cefetmg.grow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import br.cefetmg.grow.model.PlantaUsuario;
import br.cefetmg.grow.model.Registro;
import br.cefetmg.grow.repository.EspeciePlantaRepository;
import br.cefetmg.grow.repository.FasePlantaRepository;
import br.cefetmg.grow.repository.PlantaUsuarioRepository;
import br.cefetmg.grow.repository.RegistroRepository;
import br.cefetmg.grow.repository.UsuarioRepository;

class PlantaUsuarioServiceTest {

    private final PlantaUsuarioRepository plantaRepository = mock(PlantaUsuarioRepository.class);
    private final UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
    private final EspeciePlantaRepository especieRepository = mock(EspeciePlantaRepository.class);
    private final FasePlantaRepository faseRepository = mock(FasePlantaRepository.class);
    private final RegistroRepository registroRepository = mock(RegistroRepository.class);
    private PlantaUsuarioService service;

    @BeforeEach
    void setUp() {
        service = new PlantaUsuarioService(
                plantaRepository,
                usuarioRepository,
                especieRepository,
                faseRepository,
                registroRepository);
    }

    @Test
    void regarAddsTenPercentRepeatedlyAndStopsAtMaximum() {
        PlantaUsuario planta = new PlantaUsuario();
        planta.setAguaAtual(80);
        planta.setUltimaAtualizacao(LocalDateTime.now());
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));
        when(plantaRepository.save(any(PlantaUsuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        assertEquals(90, service.regar(1L).getAguaAtual());
        assertEquals(100, service.regar(1L).getAguaAtual());
        assertEquals(4, planta.getXpAtual());
        verify(registroRepository, times(2)).save(any(Registro.class));
    }

    @Test
    void regarRejectsPlantAlreadyAtMaximum() {
        PlantaUsuario planta = new PlantaUsuario();
        planta.setAguaAtual(100);
        planta.setUltimaAtualizacao(LocalDateTime.now());
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));

        assertThrows(IllegalStateException.class, () -> service.regar(1L));
    }

    @Test
    void replantarSubtractsThirtyFivePointsResetsWaterAndPreservesLightPosition() {
        PlantaUsuario planta = new PlantaUsuario();
        planta.setSaude(100);
        planta.setAguaAtual(20);
        planta.setNutrientesAtual(25);
        planta.setPosicaoAtual("MEIA_SOMBRA");
        planta.setUltimaAtualizacao(LocalDateTime.now());
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));
        when(plantaRepository.save(any(PlantaUsuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.replantar(1L);

        assertEquals(65, response.getSaude());
        assertEquals(60, response.getAguaAtual());
        assertEquals(60, response.getNutrientesAtual());
        assertEquals("MEIA_SOMBRA", response.getPosicaoAtual());

        ArgumentCaptor<Registro> registroCaptor = ArgumentCaptor.forClass(Registro.class);
        verify(registroRepository).save(registroCaptor.capture());
        Registro registro = registroCaptor.getValue();
        assertEquals("REPLANTAR", registro.getTipoAcao());
        assertEquals(100, registro.getValorAnterior());
        assertEquals(65, registro.getValorNovo());
        assertEquals(60, registro.getAguaPlanta());
        assertEquals(60, registro.getNutrientes());
        assertEquals(0, registro.getXpRecebido());
        assertTrue(registro.getObservacao().contains("outro solo"));

        assertEquals(30, service.replantar(1L).getSaude());
    }

    @Test
    void replantarRejectsDeadPlant() {
        PlantaUsuario planta = new PlantaUsuario();
        planta.setSaude(0);
        planta.setUltimaAtualizacao(LocalDateTime.now());
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));

        assertThrows(IllegalStateException.class, () -> service.replantar(1L));
        verify(plantaRepository, times(0)).save(any(PlantaUsuario.class));
    }

    @Test
    void replantingAtOneHealthCausesDeathAndPreventsFurtherCare() {
        PlantaUsuario planta = new PlantaUsuario();
        planta.setSaude(1);
        planta.setPosicaoAtual("MEIA_SOMBRA");
        planta.setUltimaAtualizacao(LocalDateTime.now());
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));
        when(plantaRepository.save(any(PlantaUsuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        assertEquals(0, service.replantar(1L).getSaude());
        assertThrows(IllegalStateException.class, () -> service.regar(1L));
        assertThrows(IllegalStateException.class, () -> service.replantar(1L));
    }

    @Test
    void observarRevealsPestAndAppliesDailyHealthDamage() {
        PlantaUsuario planta = new PlantaUsuario();
        LocalDateTime agora = LocalDateTime.now();
        planta.setSaude(100);
        planta.setUltimaAtualizacao(agora);
        planta.setPragaAtual(null);
        planta.setProximaPragaEm(agora.minusDays(2));
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));
        when(plantaRepository.save(any(PlantaUsuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var resultado = service.observar(1L);

        assertTrue(resultado.isPragaEncontrada());
        assertTrue(resultado.isPodeTratar());
        assertEquals("Pulgões", resultado.getPragaNome());
        assertEquals(96, resultado.getSaude());
        assertEquals("PULGOES", planta.getPragaAtual());
        verify(registroRepository).save(any(Registro.class));
    }

    @Test
    void observarSemInfestacaoIniciaPrazoDaPrimeiraPraga() {
        PlantaUsuario planta = new PlantaUsuario();
        planta.setSaude(100);
        planta.setUltimaAtualizacao(LocalDateTime.now());
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));
        when(plantaRepository.save(any(PlantaUsuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var resultado = service.observar(1L);

        assertFalse(resultado.isPragaEncontrada());
        assertFalse(resultado.isPodeTratar());
        assertTrue(planta.getProximaPragaEm().isAfter(LocalDateTime.now().plusDays(6)));
    }

    @Test
    void tratarPragaInterrompeInfestacaoSemRecuperarSaudePerdida() {
        PlantaUsuario planta = new PlantaUsuario();
        LocalDateTime agora = LocalDateTime.now();
        planta.setSaude(74);
        planta.setPragaAtual("PULGOES");
        planta.setInicioPraga(agora.minusDays(3));
        planta.setUltimaInspecaoPraga(agora);
        planta.setUltimoDanoPraga(agora);
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));
        when(plantaRepository.save(any(PlantaUsuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var resposta = service.tratarPraga(1L);

        assertEquals(74, resposta.getSaude());
        assertNull(planta.getPragaAtual());
        assertTrue(planta.getProximaPragaEm().isAfter(agora.plusDays(13)));
        verify(registroRepository).save(any(Registro.class));
    }

    @Test
    void tratarPragaExigeInspecaoAnterior() {
        PlantaUsuario planta = new PlantaUsuario();
        planta.setSaude(80);
        planta.setPragaAtual("PULGOES");
        planta.setInicioPraga(LocalDateTime.now().minusDays(1));
        when(plantaRepository.findById(1L)).thenReturn(Optional.of(planta));

        assertThrows(IllegalStateException.class, () -> service.tratarPraga(1L));
    }
}
