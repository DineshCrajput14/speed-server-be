const columns = require('./columns.json');

function toCamelCase(str) {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2') 
    .split('_')
    .map((word, i) =>
      i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('');
}

columns.forEach(({ table, column }) => {
  const newName = toCamelCase(column);
  if (column !== newName) {
    console.log(`EXEC sp_rename '${table}.${column}', '${newName}', 'COLUMN';`);
  }
});
