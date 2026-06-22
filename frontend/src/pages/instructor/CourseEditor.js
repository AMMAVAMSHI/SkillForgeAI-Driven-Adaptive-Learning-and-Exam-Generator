import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Input, Textarea, Select, Button, Alert, Spinner, Modal } from '../../components/common/UI';
import { instructorCourseAPI } from '../../services/api';

const EMPTY_COURSE = { title: '', description: '', difficultyLevel: 'BEGINNER', category: '', tags: '', thumbnailUrl: '', isPublished: false };
const EMPTY_MODULE = { title: '', description: '', videoUrl: '', pdfUrl: '', content: '', externalResources: '', durationMinutes: 0, orderIndex: 0 };

export default function CourseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState(EMPTY_COURSE);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [msg, setMsg] = useState('');
  const [courseId, setCourseId] = useState(id || null);
  const [modModal, setModModal] = useState(false);
  const [modForm, setModForm] = useState(EMPTY_MODULE);
  const [editingMod, setEditingMod] = useState(null);
  const [tab, setTab] = useState('details');

  useEffect(() => {
    if (!isEdit) return;
    Promise.all([
      instructorCourseAPI.getAll(),
      instructorCourseAPI.getModules(id),
    ]).then(([cr, mr]) => {
      const c = (cr.data.data || []).find(x => String(x.id) === String(id));
      if (c) setForm({ title: c.title || '', description: c.description || '', difficultyLevel: c.difficultyLevel || 'BEGINNER', category: c.category || '', tags: c.tags || '', thumbnailUrl: c.thumbnailUrl || '', isPublished: c.isPublished || false });
      setModules(mr.data.data || []);
    }).finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target ? e.target.value : e }));

  const saveCourse = async () => {
    try {
      if (isEdit) {
        await instructorCourseAPI.update(id, form);
        setMsg('✅ Course updated!');
      } else {
        const r = await instructorCourseAPI.create(form);
        setCourseId(r.data.data.id);
        setMsg('✅ Course created! Now add modules.');
        setTab('modules');
      }
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ ' + (e.response?.data?.message || 'Save failed')); }
  };

  const openModModal = (mod = null) => {
    setEditingMod(mod);
    setModForm(mod ? { title: mod.title || '', description: mod.description || '', videoUrl: mod.videoUrl || '', pdfUrl: mod.pdfUrl || '', content: mod.content || '', externalResources: mod.externalResources || '', durationMinutes: mod.durationMinutes || 0, orderIndex: mod.orderIndex || 0 } : { ...EMPTY_MODULE, orderIndex: modules.length });
    setModModal(true);
  };

  const saveModule = async () => {
    const cId = courseId || id;
    if (!cId) { setMsg('⚠️ Save course first'); return; }
    try {
      if (editingMod) { await instructorCourseAPI.updateModule(editingMod.id, { ...modForm, courseId: cId }); }
      else { await instructorCourseAPI.createModule(cId, modForm); }
      const mr = await instructorCourseAPI.getModules(cId);
      setModules(mr.data.data || []);
      setModModal(false);
      setMsg('✅ Module saved!');
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ ' + (e.response?.data?.message || 'Module save failed')); }
  };

  const deleteModule = async (modId) => {
    await instructorCourseAPI.deleteModule(modId);
    const cId = courseId || id;
    const mr = await instructorCourseAPI.getModules(cId);
    setModules(mr.data.data || []);
  };

  if (loading) return <InstructorLayout><Spinner /></InstructorLayout>;

  const tabBtn = t => ({
    padding: '8px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
    borderRadius: 8, fontFamily: 'inherit', background: tab === t ? 'rgba(108,99,255,0.15)' : 'none',
    color: tab === t ? '#6c63ff' : '#8892a4',
  });

  return (
    <InstructorLayout>
      <PageHeader title={isEdit ? 'Edit Course' : 'Create New Course'} action={<Button variant="secondary" onClick={() => navigate('/instructor/courses')}>← Back</Button>} />
      {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#1e2535', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        <button style={tabBtn('details')} onClick={() => setTab('details')}>Course Details</button>
        <button style={tabBtn('modules')} onClick={() => setTab('modules')}>Modules ({modules.length})</button>
      </div>

      {tab === 'details' && (
        <Card style={{ maxWidth: 680 }}>
          <Input label="Course Title *" value={form.title} onChange={set('title')} placeholder="e.g. Introduction to React" />
          <Textarea label="Description" value={form.description} onChange={set('description')} placeholder="What will students learn?" rows={4} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Select label="Difficulty Level" value={form.difficultyLevel} onChange={set('difficultyLevel')} options={[{ value: 'BEGINNER', label: 'Beginner' }, { value: 'INTERMEDIATE', label: 'Intermediate' }, { value: 'ADVANCED', label: 'Advanced' }]} />
            <Input label="Category" value={form.category} onChange={set('category')} placeholder="e.g. Web Development" />
          </div>
          <Input label="Tags (comma separated)" value={form.tags} onChange={set('tags')} placeholder="react, javascript, frontend" />
          <Input label="Thumbnail URL" value={form.thumbnailUrl} onChange={set('thumbnailUrl')} placeholder="https://..." />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <input type="checkbox" id="pub" checked={form.isPublished} onChange={e => setForm(p => ({ ...p, isPublished: e.target.checked }))} style={{ width: 16, height: 16 }} />
            <label htmlFor="pub" style={{ fontSize: 14, color: '#f0f4ff', cursor: 'pointer' }}>Publish course (visible to students)</label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button onClick={saveCourse}>{isEdit ? 'Update Course' : 'Create Course'}</Button>
            <Button variant="secondary" onClick={() => navigate('/instructor/courses')}>Cancel</Button>
          </div>
        </Card>
      )}

      {tab === 'modules' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <Button onClick={() => openModModal()}>+ Add Module</Button>
          </div>
          {modules.length === 0 ? (
            <Card style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📦</div>
              <div style={{ color: '#8892a4', fontSize: 14 }}>No modules yet. Add your first module.</div>
            </Card>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {modules.map((m, i) => (
                <Card key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: '#252d3d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#6c63ff', fontWeight: 700 }}>{i + 1}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: '#f0f4ff' }}>{m.title}</div>
                      <div style={{ fontSize: 12, color: '#8892a4', display: 'flex', gap: 10, marginTop: 2 }}>
                        {m.videoUrl && <span>📹 Video</span>}
                        {m.pdfUrl && <span>📄 PDF</span>}
                        {m.durationMinutes > 0 && <span>⏱ {m.durationMinutes}min</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button size="sm" variant="secondary" onClick={() => openModModal(m)}>✏️ Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => deleteModule(m.id)}>🗑</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal isOpen={modModal} onClose={() => setModModal(false)} title={editingMod ? 'Edit Module' : 'Add Module'} width={600}>
        <Input label="Module Title *" value={modForm.title} onChange={e => setModForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Introduction to Components" />
        <Textarea label="Description" value={modForm.description} onChange={e => setModForm(p => ({ ...p, description: e.target.value }))} placeholder="What is covered in this module?" rows={2} />
        <Input label="Video URL" value={modForm.videoUrl} onChange={e => setModForm(p => ({ ...p, videoUrl: e.target.value }))} placeholder="https://youtube.com/..." />
        <Input label="PDF URL" value={modForm.pdfUrl} onChange={e => setModForm(p => ({ ...p, pdfUrl: e.target.value }))} placeholder="https://..." />
        <Textarea label="Content (text)" value={modForm.content} onChange={e => setModForm(p => ({ ...p, content: e.target.value }))} placeholder="Write lesson content here..." rows={4} />
        <Input label="External Resources" value={modForm.externalResources} onChange={e => setModForm(p => ({ ...p, externalResources: e.target.value }))} placeholder="Links to docs, articles..." />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Input label="Duration (minutes)" type="number" value={modForm.durationMinutes} onChange={e => setModForm(p => ({ ...p, durationMinutes: parseInt(e.target.value) || 0 }))} />
          <Input label="Order Index" type="number" value={modForm.orderIndex} onChange={e => setModForm(p => ({ ...p, orderIndex: parseInt(e.target.value) || 0 }))} />
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <Button onClick={saveModule}>Save Module</Button>
          <Button variant="secondary" onClick={() => setModModal(false)}>Cancel</Button>
        </div>
      </Modal>
    </InstructorLayout>
  );
}
