import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Badge, Button, Spinner, EmptyState, Modal, Alert } from '../../components/common/UI';
import { instructorQuizAPI, instructorUserAPI } from '../../services/api';

export default function ManageQuizzes() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () => Promise.all([instructorQuizAPI.getAll(), instructorUserAPI.getStudents()])
    .then(([qr, sr]) => { setQuizzes(qr.data.data || []); setStudents(sr.data.data || []); })
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    await instructorQuizAPI.delete(deleteId);
    setDeleteId(null); load();
  };

  const handleAssign = async () => {
    if (!selectedStudents.length) { setMsg('⚠️ Select at least one student'); return; }
    try {
      await instructorQuizAPI.assign(assignModal, selectedStudents.map(Number));
      setMsg('✅ Quiz assigned to ' + selectedStudents.length + ' student(s)!');
      setAssignModal(null); setSelectedStudents([]);
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ Assignment failed'); }
  };

  const toggleStudent = (id) => setSelectedStudents(prev => prev.includes(String(id)) ? prev.filter(s => s !== String(id)) : [...prev, String(id)]);

  if (loading) return <InstructorLayout><Spinner /></InstructorLayout>;

  return (
    <InstructorLayout>
      <PageHeader title="Quiz Manager" subtitle={`${quizzes.length} quizzes`} action={
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={() => navigate('/instructor/quizzes/generate-ai')}>🤖 AI Generate</Button>
          <Button onClick={() => navigate('/instructor/quizzes/new')}>+ New Quiz</Button>
        </div>
      } />
      {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}

      {quizzes.length === 0 ? (
        <EmptyState icon="📝" title="No quizzes yet" description="Create a quiz manually or use AI" action={<Button onClick={() => navigate('/instructor/quizzes/new')}>+ Create Quiz</Button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {quizzes.map(q => (
            <Card key={q.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                  <Badge variant={q.isPublished ? 'green' : 'yellow'}>{q.isPublished ? 'Live' : 'Draft'}</Badge>
                  <Badge variant={q.difficultyLevel === 'EASY' ? 'green' : q.difficultyLevel === 'HARD' ? 'red' : 'yellow'}>{q.difficultyLevel}</Badge>
                  {q.aiGenerated && <Badge variant="purple">🤖 AI</Badge>}
                  {q.courseName && <Badge variant="blue">{q.courseName}</Badge>}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{q.title}</h3>
                <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#8892a4' }}>
                  <span>❓ {q.questions?.length || 0} questions</span>
                  <span>⏱ {q.timeLimitMinutes} min</span>
                  <span>🎯 Pass: {q.passingScore}%</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Button size="sm" variant="secondary" onClick={() => { setAssignModal(q.id); setSelectedStudents([]); }}>👥 Assign</Button>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/instructor/quizzes/${q.id}/edit`)}>✏️ Edit</Button>
                <Button size="sm" variant="danger" onClick={() => setDeleteId(q.id)}>🗑</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Quiz" width={400}>
        <p style={{ color: '#8892a4', marginBottom: 20 }}>Delete this quiz? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>

      <Modal isOpen={!!assignModal} onClose={() => setAssignModal(null)} title="Assign Quiz to Students" width={500}>
        <p style={{ color: '#8892a4', fontSize: 13, marginBottom: 16 }}>Select students to assign this quiz:</p>
        {students.length === 0 ? (
          <p style={{ color: '#8892a4', fontSize: 13 }}>No students registered yet.</p>
        ) : (
          <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
            <div style={{ padding: '8px 12px', background: '#252d3d', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: '#6c63ff', fontWeight: 600 }}
              onClick={() => setSelectedStudents(selectedStudents.length === students.length ? [] : students.map(s => String(s.id)))}>
              {selectedStudents.length === students.length ? '☑ Deselect All' : '☐ Select All'}
            </div>
            {students.map(s => (
              <div key={s.id} onClick={() => toggleStudent(s.id)} style={{ padding: '10px 12px', background: selectedStudents.includes(String(s.id)) ? 'rgba(108,99,255,0.15)' : '#252d3d', border: '1px solid ' + (selectedStudents.includes(String(s.id)) ? '#6c63ff' : '#3a4460'), borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 20, height: 20, borderRadius: 4, border: '2px solid ' + (selectedStudents.includes(String(s.id)) ? '#6c63ff' : '#4a5568'), background: selectedStudents.includes(String(s.id)) ? '#6c63ff' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff' }}>
                  {selectedStudents.includes(String(s.id)) && '✓'}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#f0f4ff' }}>{s.fullName || s.username}</div>
                  <div style={{ fontSize: 11, color: '#8892a4' }}>{s.email}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}
        <div style={{ display: 'flex', gap: 10 }}>
          <Button onClick={handleAssign}>Assign ({selectedStudents.length})</Button>
          <Button variant="secondary" onClick={() => setAssignModal(null)}>Cancel</Button>
        </div>
      </Modal>
    </InstructorLayout>
  );
}
