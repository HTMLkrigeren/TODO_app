const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Sett opp MySQL-tilkobling
const db = mysql.createConnection({
	host: 'localhost', // Endre til din MySQL-server hvis nødvendig
	user: 'root',      // Endre til din MySQL-bruker
	password: 'A*M$jHTP&k@w32Yp5%ur3NLZaSv4&B#8&P9@TG2ii!w*LaZk^W7eP4ZL4@C7',      // Endre til ditt MySQL-passord
	database: 'todo_app' // Endre til ditt database-navn
});

db.connect((err) => {
	if (err) {
		console.error('Feil ved tilkobling til MySQL:', err);
		process.exit(1);
	}
	console.log('Tilkoblet til MySQL!');
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


// Hent alle TODOs
app.get('/api/todos', (req, res) => {
	db.query('SELECT * FROM todos', (err, results) => {
		if (err) return res.status(500).json({ error: err });
		res.json(results);
	});
});

// Legg til ny TODO
app.post('/api/todos', (req, res) => {
	const { title } = req.body;
	if (!title) return res.status(400).json({ error: 'Title is required' });
	db.query('INSERT INTO todos (title, completed) VALUES (?, ?)', [title, false], (err, result) => {
		if (err) return res.status(500).json({ error: err });
		res.json({ id: result.insertId, title, completed: false });
	});
});

// Oppdater TODO (f.eks. completed)
app.put('/api/todos/:id', (req, res) => {
	const { completed, title } = req.body;
	if (typeof completed !== 'undefined') {
		db.query('UPDATE todos SET completed = ? WHERE id = ?', [completed, req.params.id], (err) => {
			if (err) return res.status(500).json({ error: err });
			res.json({ id: req.params.id, completed });
		});
	} else if (typeof title !== 'undefined') {
		db.query('UPDATE todos SET title = ? WHERE id = ?', [title, req.params.id], (err) => {
			if (err) return res.status(500).json({ error: err });
			res.json({ id: req.params.id, title });
		});
	} else {
		res.status(400).json({ error: 'No valid fields to update' });
	}
});

// Slett TODO
app.delete('/api/todos/:id', (req, res) => {
	db.query('DELETE FROM todos WHERE id = ?', [req.params.id], (err) => {
		if (err) return res.status(500).json({ error: err });
		res.sendStatus(204);
	});
});

app.listen(PORT, () => {
	console.log(`Server kjører på http://localhost:${PORT}`);
});
