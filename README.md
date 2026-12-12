# Grow!

## Sobre

**Grow!** é um aplicativo educacional desenvolvido para auxiliar o ensino de botânica, principalmente no ensino fundamental. Por meio de plantas virtuais e recursos de gamificação, permite que os alunos aprendam sobre o desenvolvimento das plantas de forma interativa, enquanto professores e responsáveis acompanham simultaneamente seu progresso.

Documentação atualizada: [Doc_3_Documentacao_do_Software_GROW (1)_compressed.pdf](https://github.com/user-attachments/files/36270676/Doc_3_Documentacao_do_Software_GROW.1._compressed.pdf)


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


# Instalação

## Pré-requisitos

Antes de iniciar, instale ou configure:

- **JDK 21:** ambiente de execução Java.
- **Node.js 20.19+ ou 22.12+:** ambiente para execução do frontend.
- **npm:** gerenciador de pacotes do Node.js.
- **PostgreSQL 14+:** banco de dados.
- **Conta Gmail:** com [senha de aplicativo](https://support.google.com/accounts/answer/185833), para envio de e-mails.
- **Conta Cloudinary:** [acesse o site](https://cloudinary.com/) para configurar o armazenamento de imagens.
- **Firebase (opcional):** utilizado para notificações push.

O Maven Wrapper já está incluído no projeto, portanto não é necessário instalar o Maven separadamente.

## Vídeo Demonstrativo

Vídeo demonstrando o projeto e suas funcionalidades: https://youtu.be/IxFmlYjyHtk

## 1. Extraia o projeto

Extraia o arquivo ZIP e acesse a pasta principal:

```bash
unzip GROW-APP-DE-BOTANICA-main.zip
cd GROW-APP-DE-BOTANICA-main
```

## 2. Crie o banco de dados

Com o PostgreSQL instalado e em execução, acesse o terminal:

```bash
psql -U postgres
```

Execute o comando para criar o banco:

```sql
CREATE DATABASE grow;
```

Para sair:

```sql
\q
```

**Observação:** o projeto não possui um arquivo `schema.sql`. As tabelas são criadas e atualizadas automaticamente na primeira execução, por meio da configuração `ddl-auto: update` do Hibernate.

## 3. Configure o backend

O backend utiliza variáveis de ambiente para configurar a conexão com o banco de dados e os serviços externos.

Configure as seguintes variáveis:

| Variável | Descrição |
|---|---|
| `DB_URL` | URL de conexão com o PostgreSQL. |
| `DB_USER` | Usuário do banco de dados. |
| `DB_PASSWORD` | Senha do banco de dados. |
| `MAIL_USERNAME` | Endereço de e-mail utilizado pelo sistema. |
| `MAIL_PASSWORD` | Senha de aplicativo do Gmail. |
| `CLOUDINARY_CLOUD_NAME` | Nome da conta Cloudinary. |
| `CLOUDINARY_API_KEY` | Chave de API do Cloudinary. |
| `CLOUDINARY_API_SECRET` | Chave secreta do Cloudinary. |
| `FIREBASE_CREDENTIALS_PATH` | Caminho do arquivo de credenciais do Firebase (opcional). |

### Linux/macOS

Configure as variáveis no terminal:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/grow
export DB_USER=postgres
export DB_PASSWORD=sua_senha

export MAIL_USERNAME=seu_email@gmail.com
export MAIL_PASSWORD=senha_app_gmail

export CLOUDINARY_CLOUD_NAME=xxx
export CLOUDINARY_API_KEY=xxx
export CLOUDINARY_API_SECRET=xxx
```

### Windows (PowerShell)

No Windows, utilize o seguinte formato:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/grow"
$env:DB_USER="postgres"
$env:DB_PASSWORD="sua_senha"

$env:MAIL_USERNAME="seu_email@gmail.com"
$env:MAIL_PASSWORD="senha_app_gmail"

$env:CLOUDINARY_CLOUD_NAME="xxx"
$env:CLOUDINARY_API_KEY="xxx"
$env:CLOUDINARY_API_SECRET="xxx"
```

**Observações:**

- As variáveis do Cloudinary e do Gmail não possuem valores padrão. Caso não sejam configuradas, o backend não será iniciado.
- Para testes locais, podem ser utilizados valores fictícios, mas o envio de e-mails e o upload de imagens não funcionarão.
- O Firebase é opcional. Sem o arquivo de credenciais, as notificações push ficam desativadas, mas o sistema continua funcionando.

## 4. Inicie o backend

Acesse a pasta `grow-api`:

```bash
cd grow-api
```

Execute o projeto:

```bash
./mvnw spring-boot:run
```

No Windows:

```cmd
mvnw.cmd spring-boot:run
```

Após a inicialização, a API estará disponível em:

- **API:** http://localhost:8080
- **Swagger:** http://localhost:8080/swagger-ui/index.html

## 5. Configure o frontend

Por padrão, o frontend está configurado para utilizar a API publicada no Render.

Para utilizar o backend local, altere a URL da API nos seguintes arquivos:

- `src/environments/environment.ts`
- `src/environments/environment.prod.ts`

Substitua a URL existente por:

```typescript
apiUrl: 'http://localhost:8080/api'
```

## 6. Inicie o frontend

Acesse a pasta `grow-front`:

```bash
cd grow-front
```

Instale as dependências:

```bash
npm install
```

Caso ainda não tenha o Ionic CLI instalado, execute:

```bash
npm install -g @ionic/cli
```

Inicie a aplicação:

```bash
ionic serve
```

O frontend estará disponível em:

- **Ionic:** http://localhost:8100
- **Angular:** http://localhost:4200 (utilizando `ng serve`).

Esses endereços já estão liberados na configuração CORS do backend.

> **Atalho:** caso queira apenas visualizar e testar a aplicação, não é necessário configurar o banco de dados nem iniciar o backend local. Basta executar o frontend seguindo o passo 6. Nesse caso, a aplicação utilizará a API publicada no Render.

---

# Uso

## Primeiro acesso

O sistema não possui uma conta de administrador pré-cadastrada. Para começar, crie uma conta diretamente pela tela de cadastro da aplicação, selecionando um dos seguintes perfis:

- **PROFESSOR:** responsável pela criação e gerenciamento de turmas, plantas, conteúdos e atividades.
- **ALUNO:** participa das turmas e realiza os cuidados com as plantas virtuais.
- **RESPONSÁVEL:** vincula sua conta à conta do aluno por meio do identificador dele e acompanha seu desenvolvimento.

### Fluxo recomendado para testes

1. Crie uma conta com o perfil **PROFESSOR**.
2. Crie uma turma e configure as plantas virtuais.
3. Crie uma conta com o perfil **ALUNO**.
4. Entre na turma utilizando o acesso disponibilizado.
5. Crie uma conta com o perfil **RESPONSÁVEL** e realize a vinculação ao aluno.

---

# Build mobile (Capacitor)

Para gerar a versão Android da aplicação, acesse a pasta `grow-front`:

```bash
cd grow-front
```

Execute os comandos:

```bash
ionic build
npx cap add android
npx cap sync
npx cap open android
```

O Android Studio será aberto para permitir a compilação e execução do aplicativo.

**Observação:** ao utilizar um emulador Android, o endereço `localhost` não representa o computador hospedeiro. Para acessar a API local, utilize:

```text
http://10.0.2.2:8080/api
```

O endereço já está contemplado na configuração CORS do backend.

Verifique também se o `outputPath` configurado no `angular.json` corresponde ao `webDir: 'www'` definido no `capacitor.config.ts`.

---

# Deploy com Docker (Backend)

O backend também pode ser executado utilizando Docker.

Acesse a pasta `grow-api`:

```bash
cd grow-api
```

Construa a imagem:

```bash
docker build -t grow-api .
```

Execute o container:

```bash
docker run -p 8080:8080 \
  -e DB_URL=jdbc:postgresql://host.docker.internal:5432/grow \
  -e DB_USER=postgres \
  -e DB_PASSWORD=sua_senha \
  -e MAIL_USERNAME=seu_email@gmail.com \
  -e MAIL_PASSWORD=senha_app_gmail \
  -e CLOUDINARY_CLOUD_NAME=xxx \
  -e CLOUDINARY_API_KEY=xxx \
  -e CLOUDINARY_API_SECRET=xxx \
  grow-api
```

**Observação:** o Dockerfile utiliza Java 25, enquanto o `pom.xml` especifica Java 21. Recomenda-se alinhar as versões para manter a consistência do ambiente de execução.

---

# Problemas comuns

| Problema | Possível solução |
|---|---|
| `Could not resolve placeholder 'CLOUDINARY_...'` | Verifique se todas as variáveis de ambiente obrigatórias foram configuradas. |
| Erro de CORS no navegador | Confira se o frontend está sendo executado nas portas `8100` ou `4200`. |
| E-mails não são enviados | Utilize uma senha de aplicativo do Gmail, em vez da senha convencional da conta. |
| Primeira requisição lenta no Render | A hospedagem gratuita pode suspender temporariamente a aplicação por inatividade, aumentando o tempo de resposta na primeira requisição. |

---

# Observações de segurança

- A chave utilizada para autenticação JWT está definida diretamente no código, no arquivo `JwtUtil.java`. Para ambientes de produção, recomenda-se armazená-la em uma variável de ambiente.
- Não compartilhe senhas, chaves de API ou arquivos de credenciais do Firebase.
- Não envie arquivos `.env` ou outras configurações que contenham informações sensíveis para o repositório público.


