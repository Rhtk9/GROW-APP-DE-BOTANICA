## Sobre

**Grow!** é um aplicativo educacional desenvolvido para auxiliar o ensino de botânica, principalmente no ensino fundamental. Por meio de plantas virtuais e recursos de gamificação, permite que os alunos aprendam sobre o desenvolvimento das plantas de forma interativa, enquanto professores e responsáveis acompanham simultaneamente seu progresso.

### Problema que resolve

- **Ensino pouco interativo** de botânica, muitas vezes limitado a explicações teóricas e atividades escritas.
- **Dificuldade de acompanhamento** dos alunos fora do ambiente escolar.
- **Distanciamento entre escola e família** no acompanhamento do aprendizado.
- **Limitações das atividades práticas**, que dependem de materiais físicos e acompanhamento constante.

### Diferenciais

- **Aprendizagem gamificada** por meio do cuidado de plantas virtuais.
- **Acompanhamento compartilhado** entre professores e responsáveis.
- **Simulação do crescimento das plantas**, com diferentes fases de desenvolvimento.
- **Interação com fatores ambientais**, como luz, água e solo.
- **Integração entre escola e família**, permitindo a continuidade do aprendizado dentro e fora da sala de aula.

---

## Linguagens e tecnologias

O projeto tem duas partes: grow-front (o que o usuário vê) e grow-api (o "cérebro" no servidor).

Parte	Tecnologia
## Front	TypeScript com Angular 20 e Ionic 8. O Capacitor 8 transforma o site em app Android (câmera, push, etc.).
## Back	Java 21 com Spring Boot 3.5, banco PostgreSQL via JPA/Hibernate, segurança com JWT, documentação automática com Swagger.
## Extras	Cloudinary (guarda imagens), Firebase (notificações push), Gmail SMTP (e-mails), Docker (empacota a API).

## Funcionalidades

### Para Alunos

- Cadastro e gerenciamento de perfil.
- Entrada em turmas criadas pelos professores.
- Visualização das plantas virtuais vinculadas à turma.
- Cuidados com as plantas e acompanhamento de seu crescimento.
- Ajuste de fatores ambientais (luz, água e solo).
- Compartilhamento de progresso e conquistas.
- Recebimento de notificações sobre os cuidados necessários.

### Para Professores

- Cadastro e gerenciamento de turmas.
- Gerenciamento de plantas virtuais.
- Vinculação de plantas às turmas.
- Gerenciamento de conteúdos e tarefas.
- Acompanhamento do desenvolvimento e participação dos alunos.

### Para Responsáveis

- Vinculação da conta ao aluno por meio de seu identificador.
- Acompanhamento do desempenho do aluno.
- Visualização do progresso e desenvolvimento das plantas virtuais.

### Para o Sistema

- Atualização automática das fases de crescimento das plantas.
- Sistema de pontos e recompensas.
- Notificações sobre cuidados pendentes.
- Geração de relatórios de desempenho, turmas e evolução das plantas.
- Controle de acesso conforme o perfil de cada usuário.

---

## Regras de Negócio e Segurança

- Cadastro e login mediante e-mail válido.
- Controle de acesso conforme o tipo de usuário.
- Plantas virtuais obrigatoriamente vinculadas a turmas.
- Alunos precisam estar vinculados a uma turma para acessar suas plantas.
- Responsáveis precisam vincular suas contas às dos alunos.
- Validação dos campos obrigatórios e prevenção de cadastros duplicados.
- Perda de pontos de crescimento ou saúde da planta em caso de negligência nos cuidados.

PDF atualizado da documentação do projeto :[Doc_3_Documentacao_do_Software_GROW-compactado.pdf](https://github.com/user-attachments/files/35988467/Doc_3_Documentacao_do_Software_GROW-compactado.pdf)

