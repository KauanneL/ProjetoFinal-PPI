
const pool = require('./config/db');
const bcrypt = require('bcryptjs');
const readline = require('readline/promises');
const { stdin, stdout } = require('process');

const rl = readline.createInterface({ input: stdin, output: stdout }); 

async function criarFuncionario() {
  try {
    const nome = await rl.question('Nome do funcionário: ');
    const email = (await rl.question('E-mail: ')).trim().toLowerCase();
    const senha = await rl.question('Senha: ');

    if (!nome.trim() || !email || !senha) {
      console.log('Preencha todos os campos.');
      return;
    }

    if (senha.length < 8) {
      console.log('A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    const senhaHash = await bcrypt.hash(senha, 12); 

    await pool.query(
      `INSERT INTO funcionarios (nome, email, senha_hash)
       VALUES (?, ?, ?)`,
      [nome.trim(), email, senhaHash]
    );

    console.log('Funcionário cadastrado com sucesso!');

  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
      console.log('Esse e-mail já está cadastrado.');
    } else {
      console.error('Erro ao cadastrar funcionário:', erro);
    }
  } finally {
    rl.close();
    await pool.end();
  }
}

criarFuncionario();
