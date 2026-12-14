const express = require('express');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());

const mysql = require('mysql2')

const db = mysql.createConnection(
    {
        host: 'localhost',
        user: 'root',
        password: "",
        database: "univercity"
    }
)

db.connect((err) => {
    if (err) {
        console.error('Database connect fail', err);
    }
    console.log('connect to MySQL')
})

app.get('/getData', (req, res) => {
    db.query('SELECT * FROM students', (err, result) => {
        if (err) {
            console.error(`Error getData,${err}`)
            return res.status(500).json({ status: 'error', message: err.message })
        }
        return res.json({ status: 'ok', data: result })
    })
})

app.post('/addstudent', (req, res) => {
    const { std_id, Name, Age, Department, Score } = req.body

    db.execute('INSERT INTO students (Std_ID,Name,Age,Department,Score) VALUES(?,?,?,?,?)',
        [std_id, Name, Age, Department, Score], (err, result) => {
            if (err) {
                console.error(`Error add Students,${err}`)
                return res.status(500).json({ status: 'Error', message: err.message })
            }
            return res.json({ status: 'ok', data: result })
        }
    )
})

app.delete('/delete/:id', (req, res) => {
    const id = Number(req.params.id)

    db.execute(`DELETE FROM students WHERE ID = ?`,[id],(err,result) => {
        if(err) {
            console.error(`Error to Delete,${err}`)
            return res.status(500).json({status:'Error',message:err.message})
        }
        res.json({status:'ok',data:result})
    })
})


app.put('/editstudent/:id', (req, res) => {
    const id = Number(req.params.id);
    const { std_id, Name, Age, Department, Score } = req.body

    if (!Number.isInteger(id)) {
        return res.status(400).json({ status: 'error', message: err.message })

    }

    db.execute('UPDATE students SET Std_ID = ? , Name = ? , Age = ? , Department = ? , Score = ? WHERE ID = ? ',
        [std_id, Name, Age, Department, Score, id], (err, result) => {
            if (err) {
                console.error('Error editting student', err);
                return res.status(500).json({ status: 'Error', message: err.message })
            }
            return res.json({ status: 'ok', data: result })
        }
    )
});

app.listen(3131, () => {
    console.log('server running')
})


