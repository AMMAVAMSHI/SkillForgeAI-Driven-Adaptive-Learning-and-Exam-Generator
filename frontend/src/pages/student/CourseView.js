import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { Card, Badge, ProgressBar, Spinner, Button } from '../../components/common/UI';
import { studentCourseAPI } from '../../services/api';

export default function CourseView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [courseRes, modulesRes] = await Promise.all([
          studentCourseAPI.getById(id),
          studentCourseAPI.getModules(id),
        ]);
        setCourse(courseRes.data.data);
        const mods = modulesRes.data.data || [];
        setModules(mods);
        if (mods.length > 0) setSelected(mods[0]);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;
  if (!course) return <StudentLayout><div style={{ color: '#ef4444' }}>Course not found</div></StudentLayout>;

  return (
    <StudentLayout>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 13, color: '#8892a4' }}>
        <span style={{ cursor: 'pointer', color: '#6c63ff' }} onClick={() => navigate('/student/my-courses')}>My Courses</span>
        <span>/</span>
        <span style={{ color: '#f0f4ff' }}>{course.title}</span>
      </div>

      {/* Course Header */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <Badge variant={course.difficultyLevel === 'BEGINNER' ? 'green' : 'yellow'}>{course.difficultyLevel}</Badge>
              {course.category && <Badge variant="blue">{course.category}</Badge>}
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#f0f4ff', marginBottom: 8, fontFamily: "'Space Grotesk', sans-serif" }}>{course.title}</h1>
            <p style={{ color: '#8892a4', fontSize: 14, marginBottom: 16, lineHeight: 1.6 }}>{course.description}</p>
            <div style={{ display: 'flex', gap: 20, fontSize: 13, color: '#4a5568', flexWrap: 'wrap' }}>
              <span>👤 {course.instructorName}</span>
              <span>📦 {modules.length} modules</span>
              <span>👥 {course.enrolledCount || 0} students</span>
            </div>
          </div>
          <div style={{ width: 200 }}>
            <ProgressBar value={course.progressPercentage || 0} label="Overall Progress" />
          </div>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20 }}>
        {/* Module List */}
        <div>
          <div style={{ fontSize: 12, color: '#8892a4', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Course Content</div>
          {modules.length === 0 ? (
            <Card><p style={{ color: '#8892a4', fontSize: 13, textAlign: 'center' }}>No modules yet</p></Card>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {modules.map((m, i) => (
                <div key={m.id} onClick={() => setSelected(m)} style={{
                  padding: '12px 14px', borderRadius: 10, cursor: 'pointer', transition: '0.15s',
                  background: selected?.id === m.id ? 'rgba(108,99,255,0.15)' : '#1e2535',
                  border: `1px solid ${selected?.id === m.id ? '#6c63ff' : '#2a3349'}`,
                  color: selected?.id === m.id ? '#6c63ff' : '#f0f4ff',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, color: '#4a5568', minWidth: 20 }}>{i + 1}.</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{m.title}</div>
                      {m.durationMinutes > 0 && <div style={{ fontSize: 11, color: '#4a5568', marginTop: 2 }}>⏱ {m.durationMinutes} min</div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Module Content */}
        <Card>
          {!selected ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#8892a4' }}>Select a module to start learning</div>
          ) : (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f0f4ff', marginBottom: 12, fontFamily: "'Space Grotesk', sans-serif" }}>{selected.title}</h2>
              {selected.description && <p style={{ color: '#8892a4', fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>{selected.description}</p>}
              {selected.videoUrl && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: '#8892a4', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>📹 Video</div>
                  <a href={selected.videoUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: 8, fontSize: 13, textDecoration: 'none', border: '1px solid rgba(239,68,68,0.3)' }}>
                    ▶ Watch Video
                  </a>
                </div>
              )}
              {selected.pdfUrl && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: '#8892a4', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>📄 PDF Resource</div>
                  <a href={selected.pdfUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', borderRadius: 8, fontSize: 13, textDecoration: 'none', border: '1px solid rgba(239,68,68,0.25)' }}>
                    📥 Download PDF
                  </a>
                </div>
              )}
              {selected.content && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: '#8892a4', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase' }}>📖 Content</div>
                  <div style={{ background: '#252d3d', borderRadius: 10, padding: 16, color: '#d1d5db', fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{selected.content}</div>
                </div>
              )}
              {selected.externalResources && (
                <div>
                  <div style={{ fontSize: 12, color: '#8892a4', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>🔗 External Resources</div>
                  <div style={{ color: '#3b82f6', fontSize: 13 }}>{selected.externalResources}</div>
                </div>
              )}
              {/* Navigation */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, paddingTop: 20, borderTop: '1px solid #2a3349' }}>
                {modules.findIndex(m => m.id === selected.id) > 0 ? (
                  <Button variant="secondary" onClick={() => setSelected(modules[modules.findIndex(m => m.id === selected.id) - 1])}>← Previous</Button>
                ) : <div />}
                {modules.findIndex(m => m.id === selected.id) < modules.length - 1 ? (
                  <Button onClick={() => setSelected(modules[modules.findIndex(m => m.id === selected.id) + 1])}>Next →</Button>
                ) : <Badge variant="green">✅ Course Complete!</Badge>}
              </div>
            </div>
          )}
        </Card>
      </div>
    </StudentLayout>
  );
}
