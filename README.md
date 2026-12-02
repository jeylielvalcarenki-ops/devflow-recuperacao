# DevFlow — Gestão de Projetos e Produtividade

**Aluno(a):** Jeyliel Valcarenki
**Turma:** T-DESI 2026  
**Unidade curricular:** Programação de Aplicativos — SENAI

## Sobre o projeto
O DevFlow é uma aplicação web para cadastrar, consultar, editar e excluir projetos. Também permite acompanhar o orçamento utilizado, verificar a força de uma chave de acesso, alternar entre tema claro e escuro e utilizar um cronômetro Pomodoro.

## Tecnologias utilizadas
- HTML5, CSS3 e JavaScript;
- Node.js e Express;
- MySQL e mysql2;
- Fetch API para comunicação entre front-end e back-end;
- Git e GitHub para versionamento.

## Estrutura
- `backend/`: servidor Express, conexão com MySQL e dependências;
- `frontend/`: interface, estilos e funcionalidades JavaScript;
- `database.sql`: criação do banco e da tabela;
- `.gitignore`: arquivos que não devem ser enviados ao GitHub.

## Como configurar o banco de dados
1. Abra o MySQL Workbench (ou outro programa MySQL).
2. Abra o arquivo `database.sql`.
3. Execute todo o script. Ele cria o banco `devflow_db` e a tabela `projetos`.

## Como configurar e iniciar o back-end
1. Instale o Node.js e tenha o MySQL em execução.
2. Abra um terminal dentro da pasta `backend`.
3. Instale as dependências com `npm install`.
4. Copie `.env.example` para um arquivo chamado `.env`.
5. No `.env`, informe o usuário e a senha corretos do seu MySQL.
6. Inicie o servidor com `node server.js`.
7. A API ficará disponível em `http://localhost:3000`.

## Como abrir o front-end
Com o servidor ligado, abra `frontend/index.html` no navegador. Se possível, utilize a extensão Live Server do Visual Studio Code.

## Rotas da API
| Método | Rota | Função |
|---|---|---|
| GET | `/projetos` | Lista projetos |
| POST | `/projetos` | Cadastra projeto |
| PUT | `/projetos/:id` | Atualiza projeto |
| DELETE | `/projetos/:id` | Exclui projeto |

## Funcionalidades
- Cadastro, listagem, edição e exclusão de projetos;
- Validação de descrição com contador de caracteres;
- Revelador temporário e indicador de força da chave;
- Controle do orçamento total de R$ 5.000,00 e alerta a partir de 80%;
- Proteção contra envio repetido por três segundos;
- Tema claro e escuro;
- Cronômetro Pomodoro com iniciar, pausar, reiniciar e contagem de ciclos.

## Capturas de tela
Adicione aqui capturas da aplicação funcionando nos dois temas:
### Tema claro
![DevFlow no tema claro](prints/tema-claro.png)
### Tema escuro
![DevFlow no tema escuro](prints/tema-escuro.png)
