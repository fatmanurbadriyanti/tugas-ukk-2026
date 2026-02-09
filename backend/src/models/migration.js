const mysql = require("mysql2");
const konekMysql = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
});

const cretaeUserTable = (koneksi) => {
    const q = 'create TABLE IF NOT EXISTS users (id INT AUTO_INCREMENT PRIMARY KEY, nama varchar(100), email varchar(100) UNIQUE, password varchar(100)'
    koneksi.query(q, (err, result) => {
        if (err) {
            console.error("error buat table user", err.stack);
            return;
        }
        console.log("table user berhasil di buat");
    });
};

const migration = () => {
    konekMysql.connect((err) => {
        if (err) {
            console.error("Error koneksi di database", err.stack);
            return;
        }
        console.log("berhasil konek mysql");
        konekMysql.query("CREATE DATABASE IF NOT EXISTS bukutamurht", (err, result) => {
            if (err) {
                console.log("Database berhasil dibuat atau sudah ada.");

                const koneksi = require("./db");
                createUserTable(koneksi);


                konekMysql.end();
            }
        });
    });
};

module.exports = migration;