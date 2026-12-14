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

app.get('/', (req, res) => {
    res.sendFile('./FormStudent.html', { root: __dirname })
})

app.get('/getData',(req,res)=>{
    db.query('SELECT * FROM students', (err, result) => {
        if (err) {
            console.error(`Error getData, ${err}`)
            return res.status(500).json({status:'error',message: err.message})
        }

        res.json({status:'ok',data: result})
    })
})

app.post('/addstudent', (req, res) => {
    const { Name, std_id, Age, Department, Score } = req.body

    db.execute(`
        INSERT INTO students (Name ,Std_ID ,Age ,Department ,Score ) VALUES (?,?,?,?,?) `
        , [Name, std_id, Age, Department, Score], (err, result) => {
            if (err) {
                console.error(`Error add student, ${err}`)
                res.status(500).json({ status: 'error', message: err.message });
                return;
            }
            res.json({ status: 'ok' })
        }
    )
})

app.delete('/delete/:id',(req,res)=> {
    const id = Number(req.params.id);
    
    if (!Number.isInteger(id)) {
        return res.status(400).json({ status: 'error', message: 'Invalid student ID' });
    }

    db.execute('DELETE FROM students WHERE ID = ?', [id], (err, result) => {
        if (err) {
            console.error('Error deleting student:', err);
            return res.status(500).json({ status: 'error', message: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'error', message: 'Student not found' });
        }

        res.json({ status: 'ok' });
    });
});


app.put('/editstudent/:id', (req, res) => {
    const id = Number(req.params.id);
    const { std_id, Name, Age, Score, Department } = req.body;

    if (!Number.isInteger(id)) {
        return res.status(400).json({ status: 'error', message: 'Invalid student ID' });
    }

    db.execute(
        'UPDATE students SET Std_ID = ? ,Name = ?, Age = ?, Score = ?, Department = ? WHERE ID = ?',
        [std_id, Name, Age, Score, Department, id],
        (err, result) => {
            if (err) {
                console.error('Error editing student:', err);
                return res.status(500).json({ status: 'error', message: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ status: 'error', message: 'Student not found' });
            }

            res.json({ status: 'ok' });
        }
    );
});

app.listen(3131, () => {
    console.log('server running')
})


