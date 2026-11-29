const pool = require('../config/db');

async function main() {
  await pool.query("UPDATE categorias SET nome = 'Documento/Cartão' WHERE nome LIKE 'Documento%'");
  await pool.query("UPDATE categorias SET nome = 'Eletrônico' WHERE nome LIKE 'Eletr%'");
  const [categorias] = await pool.query('SELECT * FROM categorias');
  console.table(categorias);
  await pool.end();
}

main();