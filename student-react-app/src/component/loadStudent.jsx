import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:3131";
const EMPTY_FORM = {
  std_id: "",
  Name: "",
  Age: "",
  Department: "",
  Score: "",
};

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/getData`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "โหลดข้อมูลไม่สำเร็จ");
      }

      if (!Array.isArray(result.data)) {
        throw new Error("ข้อมูลอยู่ในรูปเเบบที่ไม่ถูกต้อง");
      }

      setStudents(result.data);
    } catch (loadError) {
      // loadError ตัวเเปรรับ error
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };
  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const isEditing = editingId !== null; // is True or False  ?
      const response = await fetch(
        isEditing
          ? `${API_URL}/editstudent/${editingId}`
          : `${API_URL}/addstudent`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "Application/json" },
          body: JSON.stringify(form),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "บันทึกข้อมูลนักศึกษาไม่สำเร็จ");
      }
      resetForm();
      await loadStudents();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (student) => {
    setEditingId(student.ID);
    setForm({
      std_id: student.Std_ID ?? "",
      Name: student.Name ?? "",
      Age: student.Age ?? "",
      Department: student.Department ?? "",
      Score: student.Score ?? "",
    });
    setError("");
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("ต้องการลบข้อมูลนักศึกษานี้หรือไม่?")) return;

    setError("");
    try {
      const response = await fetch(`${API_URL}/delete/${id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "ลบข้อมูลนักศึกษาไม่สำเร็จ");
      }
      await loadStudents();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <main className="container">
      <header className="page-header">
        <p className="eyebrow">STUDENT RECORDS</p>
        <h1>จัดการข้อมูลนักศึกษา</h1>
        <p className="subtitle">เพิ่ม แก้ไข และลบข้อมูลนักศึกษา</p>
      </header>

      <section className="panel">
        <h2>{editingId === null ? "เพิ่มนักศึกษา" : "แก้ไขข้อมูลนักศึกษา"}</h2>
        <form className="student-form" onSubmit={handleSubmit}>
          <label>
            รหัสนักศึกษา
            <input
              name="std_id"
              value={form.std_id}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            ชื่อ
            <input
              name="Name"
              value={form.Name}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            อายุ
            <input
              name="Age"
              type="number"
              value={form.Age}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            คณะ
            <input
              name="Department"
              value={form.Department}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            คะแนน
            <input
              name="Score"
              type="number"
              value={form.Score}
              onChange={handleChange}
              required
            />
          </label>
          <div className="form-actions">
            <button className="button primary" type="submit" disabled={saving}>
              {saving
                ? "กำลังบันทึก…"
                : editingId === null
                  ? "เพิ่มข้อมูล"
                  : "บันทึก"}
            </button>
            {editingId !== null && (
              <button
                className="button secondary"
                type="button"
                onClick={resetForm}
              >
                ยกเลิก
              </button>
            )}
          </div>
        </form>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="panel">
        <div className="table-heading">
          <h2>รายชื่อนักศึกษา</h2>
          <span className="count">{students.length} รายการ</span>
        </div>
        {loading ? (
          <p className="status-message">กำลังโหลดข้อมูล…</p>
        ) : students.length === 0 ? (
          <p className="status-message">ยังไม่มีข้อมูลนักศึกษา</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>รหัสนักศึกษา</th>
                  <th>ชื่อ</th>
                  <th>อายุ</th>
                  <th>คณะ</th>
                  <th>คะแนน</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.ID}>
                    <td>{student.Std_ID ?? "None"}</td>
                    <td>{student.Name ?? "None"}</td>
                    <td>{student.Age ?? "None"}</td>
                    <td>{student.Department ?? "None"}</td>
                    <td>{student.Score ?? "None"}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="button small secondary"
                          type="button"
                          onClick={() => startEdit(student)}
                        >
                          แก้ไข
                        </button>
                        <button
                          className="button small danger"
                          type="button"
                          onClick={() => deleteStudent(student.ID)}
                        >
                          ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
