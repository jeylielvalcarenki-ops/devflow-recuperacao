const API_URL = 'http://localhost:3000/projetos';
const LIMITE_ORCAMENTO = 5000;
let projetosAtuais = [];
let intervaloPomodoro = null;
let tempoRestante = 25 * 60;
let ciclosConcluidos = 0;
let bloqueioEnvio = false;

const form = document.getElementById('formProjeto');
const projetoId = document.getElementById('projetoId');
const codigo = document.getElementById('codigo');
const titulo = document.getElementById('titulo');
const descricao = document.getElementById('descricao');
const orcamento = document.getElementById('orcamento');
const chaveAcesso = document.getElementById('chave_acesso');
const salvarBtn = document.getElementById('salvarBtn');
const mensagem = document.getElementById('mensagem');

// Carrega os dados assim que a página termina de ser montada.
document.addEventListener('DOMContentLoaded', () => {
    carregarProjetos();
    atualizarContadorDescricao();
    atualizarVisor();
});

async function carregarProjetos() {
    try {
        const resposta = await fetch(API_URL);
        if (!resposta.ok) throw new Error('Não foi possível carregar os projetos.');
        projetosAtuais = await resposta.json();
        renderizarProjetos();
        atualizarOrcamento();
    } catch (erro) {
        document.getElementById('listaProjetos').innerHTML = '<tr><td colspan="3" class="vazio">Não foi possível conectar à API. Confira se o servidor está ligado.</td></tr>';
        mostrarMensagem(erro.message, true);
    }
}

function renderizarProjetos() {
    const tbody = document.getElementById('listaProjetos');
    tbody.innerHTML = '';
    document.getElementById('quantidadeProjetos').textContent = `${projetosAtuais.length} projeto(s)`;
    if (projetosAtuais.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="vazio">Nenhum projeto cadastrado ainda.</td></tr>';
        return;
    }
    projetosAtuais.forEach(projeto => {
        const linha = document.createElement('tr');
        const identificacao = document.createElement('td');
        const codigoEl = document.createElement('strong');
        const tituloEl = document.createElement('small');
        codigoEl.textContent = projeto.codigo;
        tituloEl.textContent = projeto.titulo;
        identificacao.append(codigoEl, tituloEl);
        const valor = document.createElement('td');
        valor.textContent = Number(projeto.orcamento).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        const acoes = document.createElement('td');
        const grupo = document.createElement('div'); grupo.className = 'acoes-tabela';
        const editar = document.createElement('button'); editar.className = 'acao'; editar.textContent = 'Editar'; editar.addEventListener('click', () => prepararEdicao(projeto.id));
        const excluir = document.createElement('button'); excluir.className = 'acao excluir'; excluir.textContent = 'Excluir'; excluir.addEventListener('click', () => excluirProjeto(projeto.id));
        grupo.append(editar, excluir); acoes.append(grupo);
        linha.append(identificacao, valor, acoes); tbody.appendChild(linha);
    });
}

function atualizarOrcamento() {
    const total = projetosAtuais.reduce((soma, projeto) => soma + Number(projeto.orcamento), 0);
    const saldo = LIMITE_ORCAMENTO - total;
    document.getElementById('totalAlocado').textContent = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    document.getElementById('saldoDisponivel').textContent = saldo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const alerta = document.getElementById('alertaOrcamento');
    if (total >= LIMITE_ORCAMENTO * 0.8) alerta.classList.add('visivel');
    else alerta.classList.remove('visivel');
}

descricao.addEventListener('input', atualizarContadorDescricao);
function atualizarContadorDescricao() {
    const restantes = 140 - descricao.value.length;
    document.getElementById('contadorDescricao').textContent = `${restantes} caracteres restantes`;
    salvarBtn.disabled = bloqueioEnvio || descricao.value.length < 1 || descricao.value.length > 140;
}

chaveAcesso.addEventListener('input', atualizarForcaChave);
function atualizarForcaChave() {
    const tamanho = chaveAcesso.value.length;
    const barra = document.getElementById('barraForca');
    const texto = document.getElementById('textoForca');
    barra.className = '';
    if (tamanho >= 12) { barra.classList.add('forte'); barra.style.width = '100%'; texto.textContent = 'Força da chave: forte'; }
    else if (tamanho >= 8) { barra.classList.add('media'); barra.style.width = '65%'; texto.textContent = 'Força da chave: média'; }
    else if (tamanho >= 4) { barra.classList.add('fraca'); barra.style.width = '35%'; texto.textContent = 'Força da chave: fraca'; }
    else { barra.style.width = '0'; texto.textContent = 'Força da chave: não informada'; }
}

const olhoBtn = document.getElementById('olhoBtn');
function mostrarChave() { chaveAcesso.type = 'text'; }
function ocultarChave() { chaveAcesso.type = 'password'; }
olhoBtn.addEventListener('mousedown', mostrarChave);
olhoBtn.addEventListener('mouseup', ocultarChave);
olhoBtn.addEventListener('mouseleave', ocultarChave);
olhoBtn.addEventListener('touchstart', mostrarChave);
olhoBtn.addEventListener('touchend', ocultarChave);


form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (bloqueioEnvio) return;
    const valor = Number(orcamento.value);
    const totalAtual = projetosAtuais.reduce((soma, projeto) => soma + Number(projeto.orcamento), 0);
    const projetoEmEdicao = projetoId.value
        ? projetosAtuais.find(p => String(p.id) === projetoId.value)
        : null;
    const saldoConsiderandoEdicao = LIMITE_ORCAMENTO - totalAtual +
        (projetoEmEdicao ? Number(projetoEmEdicao.orcamento) : 0);
    if (valor <= 0) {
        return mostrarMensagem('O orçamento deve ser maior que zero.', true);
    }
    if (valor > saldoConsiderandoEdicao) {
        return mostrarMensagem('O orçamento informado ultrapassa o saldo disponível.', true);
    }
    const dados = {
        codigo: codigo.value.trim(),
        titulo: titulo.value.trim(),
        descricao: descricao.value.trim(),
        orcamento: valor,
        chave_acesso: chaveAcesso.value
    };
    const editando = projetoId.value !== '';
    const url = editando ? `${API_URL}/${projetoId.value}` : API_URL;
    bloqueioEnvio = true;
    salvarBtn.disabled = true;
    salvarBtn.textContent = 'Salvando...';
    try {
        const resposta = await fetch(url, {
            method: editando ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });
        const retorno = await resposta.json();
        if (!resposta.ok) {
            throw new Error(retorno.mensagem || 'Não foi possível salvar.');
        }
        mostrarMensagem(retorno.mensagem || 'Projeto salvo!');
        limparFormulario();
        await carregarProjetos();
    } catch (erro) {
        mostrarMensagem(erro.message, true);
    } finally {
        salvarBtn.textContent = 'Aguarde 3s...';
        setTimeout(() => {
            bloqueioEnvio = false;
            salvarBtn.textContent = projetoId.value
                ? 'Salvar alterações'
                : 'Salvar projeto';
            atualizarContadorDescricao();
        }, 3000);
    }
});


function prepararEdicao(id) {
    const projeto = projetosAtuais.find(item => item.id === id);
    if (!projeto) return;
    projetoId.value = projeto.id;
    codigo.value = projeto.codigo;
    titulo.value = projeto.titulo;
    descricao.value = projeto.descricao;
    orcamento.value = Number(projeto.orcamento);
    chaveAcesso.value = projeto.chave_acesso;
    document.getElementById('tituloFormulario').textContent = 'Editar projeto';
    salvarBtn.textContent = 'Salvar alterações';
    document.getElementById('cancelarBtn').hidden = false;
    atualizarContadorDescricao(); atualizarForcaChave();
    document.getElementById('formProjeto').scrollIntoView({ behavior: 'smooth' });
}

async function excluirProjeto(id) {
    if (!confirm('Tem certeza de que deseja excluir este projeto?')) return;
    try {
        const resposta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const retorno = await resposta.json();
        if (!resposta.ok) throw new Error(retorno.mensagem || 'Não foi possível excluir.');
        mostrarMensagem(retorno.mensagem); await carregarProjetos();
    } catch (erro) { mostrarMensagem(erro.message, true); }
}

function limparFormulario() {
    form.reset();
    projetoId.value = '';
    salvarBtn.textContent = 'Salvar projeto';
    document.getElementById('tituloFormulario').textContent = 'Novo projeto';
    document.getElementById('cancelarBtn').hidden = true;
    document.getElementById('barraForca').className = '';
    document.getElementById('barraForca').style.width = '0';
    document.getElementById('textoForca').textContent = 'Força da chave: não informada';
    atualizarContadorDescricao();
}
document.getElementById('cancelarBtn').addEventListener('click', limparFormulario);
function mostrarMensagem(texto, erro = false) { mensagem.textContent = texto; mensagem.className = erro ? 'mensagem erro' : 'mensagem'; }

// Alternância entre os temas claro e escuro.
let temaEscuro = false;
document.getElementById('temaBtn').addEventListener('click', () => {
    temaEscuro = !temaEscuro;
    document.body.classList.toggle('modo-escuro');
    document.getElementById('temaBtn').textContent = temaEscuro ? 'Voltar ao Claro' : 'Ativar Escuro';
});

// Pomodoro: mantém apenas um intervalo ativo por vez.
function atualizarVisor() {
    const minutos = Math.floor(tempoRestante / 60);
    const segundos = tempoRestante % 60;
    document.getElementById('visorTempo').textContent = `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
}
document.getElementById('iniciarBtn').addEventListener('click', () => {
    if (intervaloPomodoro !== null) return;
    if (tempoRestante === 0) tempoRestante = 25 * 60;
    document.getElementById('estadoPomodoro').textContent = 'Em foco...';
    intervaloPomodoro = setInterval(() => {
        if (tempoRestante > 0) { tempoRestante--; atualizarVisor(); }
        if (tempoRestante === 0) {
            clearInterval(intervaloPomodoro); intervaloPomodoro = null;
            ciclosConcluidos++;
            document.getElementById('contadorCiclos').textContent = ciclosConcluidos;
            document.getElementById('estadoPomodoro').textContent = 'Ciclo concluído! Parabéns.';
        }
    }, 1000);
});
document.getElementById('pausarBtn').addEventListener('click', () => {
    if (intervaloPomodoro !== null) { clearInterval(intervaloPomodoro); intervaloPomodoro = null; }
    document.getElementById('estadoPomodoro').textContent = 'Cronômetro pausado';
});
document.getElementById('reiniciarBtn').addEventListener('click', () => {
    if (intervaloPomodoro !== null) { clearInterval(intervaloPomodoro); intervaloPomodoro = null; }
    tempoRestante = 25 * 60; atualizarVisor();
    document.getElementById('estadoPomodoro').textContent = 'Pronto para começar';
});
