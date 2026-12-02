
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Realizar login do funcionário
async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        erro: 'Informe o e-mail e a senha'
      });
    }

    const [funcionarios] = await pool.query(
      'SELECT * FROM funcionarios WHERE email = ?',
      [email.trim().toLowerCase()]
    );

    if (funcionarios.length === 0) {
      return res.status(401).json({
        erro: 'E-mail ou senha incorretos'
      });
    }

    const funcionario = funcionarios[0];

    const senhaValida = await bcrypt.compare(
      senha,
      funcionario.senha_hash
    );

    if (!senhaValida) {
      return res.status(401).json({
        erro: 'E-mail ou senha incorretos'
      });
    }

    const token = jwt.sign(
      {
        id: funcionario.id,
        nome: funcionario.nome,
        email: funcionario.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      mensagem: 'Login realizado com sucesso',
      token,
      funcionario: {
        id: funcionario.id,
        nome: funcionario.nome,
        email: funcionario.email
      }
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: 'Erro ao realizar login'
    });
  }
}

module.exports = { login };
