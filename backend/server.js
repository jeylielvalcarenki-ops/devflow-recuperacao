const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ mensagem: 'API DevFlow funcionando!' });
});

app.get('/projetos', async (req, res) => {
    try {
        const [projetos] = await db.query('SELECT * FROM projetos ORDER BY id DESC');
        res.status(200).json(projetos);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ mensagem: 'Erro ao buscar projetos.' });
    }
});

app.post('/projetos', async (req, res) => {
    try {
        const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
        if (!codigo || !titulo || !descricao || !chave_acesso || Number(orcamento) <= 0) {
            return res.status(400).json({ mensagem: 'Preencha todos os campos e informe um orçamento válido.' });
        }
        const sql = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';
        const [resultado] = await db.execute(sql, [codigo, titulo, descricao, Number(orcamento), chave_acesso]);
        res.status(201).json({ mensagem: 'Projeto cadastrado com sucesso!', id: resultado.insertId });
    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ mensagem: 'Este código já está cadastrado. Escolha outro.' });
        }
        console.error(erro);
        res.status(500).json({ mensagem: 'Erro ao cadastrar projeto.' });
    }
});

app.put('/projetos/:id', async (req, res) => {
    try {
        const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
        const { id } = req.params;
        if (!codigo || !titulo || !descricao || !chave_acesso || Number(orcamento) <= 0) {
            return res.status(400).json({ mensagem: 'Preencha todos os campos e informe um orçamento válido.' });
        }
        const sql = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';
        const [resultado] = await db.execute(sql, [codigo, titulo, descricao, Number(orcamento), chave_acesso, id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Projeto não encontrado.' });
        }
        res.status(200).json({ mensagem: 'Projeto atualizado com sucesso!' });
    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ mensagem: 'Este código já pertence a outro projeto.' });
        }
        console.error(erro);
        res.status(500).json({ mensagem: 'Erro ao atualizar projeto.' });
    }
});

app.delete('/projetos/:id', async (req, res) => {
    try {
        const [resultado] = await db.execute('DELETE FROM projetos WHERE id = ?', [req.params.id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Projeto não encontrado.' });
        }
        res.status(200).json({ mensagem: 'Projeto excluído com sucesso!' });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ mensagem: 'Erro ao excluir projeto.' });
    }
});

app.listen(PORT, () => console.log(`Servidor DevFlow rodando em http://localhost:${PORT}`));
