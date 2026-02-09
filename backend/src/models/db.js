const mysql = require("mysql2");
const koneksi = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: '',        //isi kalau ada
    database: "alat_peminjaman",
    port: 3306
})
koneksi.connect((err) =>{
    if (err) {
        console.error('Error koneksi ke MySQL', err.stack);
        return;
    }
    console.log('MySQL terhubung');
})
module.exports = koneksi;