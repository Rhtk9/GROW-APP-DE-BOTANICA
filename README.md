# Grow!

## Sobre

**Grow!** é um aplicativo educacional desenvolvido para auxiliar o ensino de botânica, principalmente no ensino fundamental. Por meio de plantas virtuais e recursos de gamificação, permite que os alunos aprendam sobre o desenvolvimento das plantas de forma interativa, enquanto professores e responsáveis acompanham simultaneamente seu progresso.

### Problema que resolve

- **Ensino pouco interativo:** o ensino de botânica muitas vezes é limitado a explicações teóricas e atividades escritas.
- **Dificuldade de acompanhamento:** limitações no acompanhamento dos alunos fora do ambiente escolar.
- **Distanciamento entre escola e família:** dificuldade de integração entre professores e responsáveis no acompanhamento do aprendizado.
- **Limitações das atividades práticas:** dependência de materiais físicos e acompanhamento constante.

### Diferenciais

- **Aprendizagem gamificada:** cuidado de plantas virtuais como recurso de aprendizagem.
- **Acompanhamento compartilhado:** integração entre professores e responsáveis.
- **Simulação do crescimento das plantas:** representação das diferentes fases de desenvolvimento.
- **Interação com fatores ambientais:** controle de elementos como luz, água e solo.
- **Integração entre escola e família:** continuidade do aprendizado dentro e fora da sala de aula.

---

## Linguagens e tecnologias

O projeto é dividido em duas partes: **grow-front**, responsável pela interface e interação com o usuário, e **grow-api**, responsável pelo processamento e gerenciamento das informações no servidor.

- **Front-end:** TypeScript com Angular 20 e Ionic 8. Capacitor 8 para integração e geração do aplicativo Android.
- **Back-end:** Java 21 com Spring Boot 3.5, responsável pela lógica e pelo processamento das informações.
- **Banco de dados:** PostgreSQL com JPA/Hibernate para armazenamento e gerenciamento dos dados.
- **Segurança:** JWT para autenticação e controle de acesso.
- **Documentação da API:** Swagger para documentação e visualização dos endpoints.
- **Armazenamento de imagens:** Cloudinary.
- **Notificações push:** Firebase.
- **Envio de e-mails:** Gmail SMTP.
- **Conteinerização:** Docker para empacotamento e execução da API.

---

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

