package com.skillforge.service;
import com.skillforge.dto.ModuleDTO;
import com.skillforge.entity.Course;
import com.skillforge.entity.Module;
import com.skillforge.repository.CourseRepository;
import com.skillforge.repository.ModuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ModuleService {
    private final ModuleRepository moduleRepo;
    private final CourseRepository courseRepo;

    public List<ModuleDTO> getCourseModules(Long courseId) {
        return moduleRepo.findByCourseIdOrderByOrderIndex(courseId).stream()
            .map(this::toDTO).collect(Collectors.toList());
    }

    public ModuleDTO createModule(ModuleDTO dto) {
        Course course = courseRepo.findById(dto.getCourseId()).orElseThrow();
        Module module = new Module();
        module.setCourse(course);
        module.setTitle(dto.getTitle());
        module.setDescription(dto.getDescription());
        module.setVideoUrl(dto.getVideoUrl());
        module.setPdfUrl(dto.getPdfUrl());
        module.setExternalResources(dto.getExternalResources());
        module.setContent(dto.getContent());
        module.setOrderIndex(dto.getOrderIndex() != null ? dto.getOrderIndex() : 0);
        module.setDurationMinutes(dto.getDurationMinutes() != null ? dto.getDurationMinutes() : 0);
        module.setIsPublished(dto.getIsPublished() != null ? dto.getIsPublished() : true);
        Module saved = moduleRepo.save(module);
        // Update course total modules
        List<Module> modules = moduleRepo.findByCourseIdOrderByOrderIndex(course.getId());
        course.setTotalModules(modules.size());
        courseRepo.save(course);
        return toDTO(saved);
    }

    public ModuleDTO updateModule(Long id, ModuleDTO dto) {
        Module module = moduleRepo.findById(id).orElseThrow();
        module.setTitle(dto.getTitle());
        module.setDescription(dto.getDescription());
        module.setVideoUrl(dto.getVideoUrl());
        module.setPdfUrl(dto.getPdfUrl());
        module.setExternalResources(dto.getExternalResources());
        module.setContent(dto.getContent());
        if (dto.getOrderIndex() != null) module.setOrderIndex(dto.getOrderIndex());
        if (dto.getDurationMinutes() != null) module.setDurationMinutes(dto.getDurationMinutes());
        if (dto.getIsPublished() != null) module.setIsPublished(dto.getIsPublished());
        return toDTO(moduleRepo.save(module));
    }

    public void deleteModule(Long id) { moduleRepo.deleteById(id); }

    private ModuleDTO toDTO(Module m) {
        ModuleDTO dto = new ModuleDTO();
        dto.setId(m.getId());
        dto.setCourseId(m.getCourse().getId());
        dto.setTitle(m.getTitle());
        dto.setDescription(m.getDescription());
        dto.setVideoUrl(m.getVideoUrl());
        dto.setPdfUrl(m.getPdfUrl());
        dto.setExternalResources(m.getExternalResources());
        dto.setContent(m.getContent());
        dto.setOrderIndex(m.getOrderIndex());
        dto.setDurationMinutes(m.getDurationMinutes());
        dto.setIsPublished(m.getIsPublished());
        return dto;
    }
}
