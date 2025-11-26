package com.health.appointment.api;
import com.health.appointment.model.Appointment;
import com.health.appointment.repo.AppointmentRepository;
import jakarta.validation.Valid;
import org.springframework.http.*; import org.springframework.security.core.Authentication; import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*; import org.springframework.web.client.RestTemplate; import org.springframework.web.server.ResponseStatusException;
import java.time.Duration; import java.time.Instant; import java.util.*;
@RestController @RequestMapping("/api/appointments")
public class AppointmentController {
  private final AppointmentRepository repo; private final RestTemplate http = new RestTemplate();
  public AppointmentController(AppointmentRepository repo){ this.repo = repo; }
  @GetMapping
  public List<Appointment> all(Authentication auth, @RequestParam(value="mine", defaultValue="false") boolean mine){
    if (!mine || auth == null) return repo.findAll();
    boolean isPatient = auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).anyMatch(a->a.equals("ROLE_PATIENT"));
    boolean isDoctor  = auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).anyMatch(a->a.equals("ROLE_DOCTOR"));
    if (isPatient) return repo.findByCreatedByEmail(auth.getName());
    if (isDoctor) {
      try {
        String url = "http://localhost:8083/api/profiles/doctors/by-email/" + auth.getName();
        Map<?,?> doc = http.getForObject(url, Map.class);
        if (doc != null && doc.get("id") != null) {
          Long doctorId = Long.valueOf(String.valueOf(doc.get("id")));
          return repo.findByDoctorId(doctorId);
        }
      } catch (Exception ignored) {}
      return List.of();
    }
    return repo.findAll();
  }
  @PostMapping @ResponseStatus(HttpStatus.CREATED)
  public Appointment create(@Valid @RequestBody AppointmentDtos.CreateRequest req, Authentication auth){
    if (auth==null || auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).noneMatch(a->a.equals("ROLE_PATIENT"))) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only PATIENT can create");
    }
    Instant start = req.scheduledAt;
    Instant end = req.scheduledAt.plus(Duration.ofMinutes(req.durationMinutes!=null? req.durationMinutes:30));
    for(Appointment a: repo.findByDoctorId(req.doctorId)){
      Instant aStart=a.getScheduledAt();
      Instant aEnd=a.getScheduledAt().plus(Duration.ofMinutes(a.getDurationMinutes()!=null?a.getDurationMinutes():30));
      boolean overlap = !aEnd.isBefore(start) && !aStart.isAfter(end);
      if(overlap) throw new ResponseStatusException(HttpStatus.CONFLICT, "Overlapping appointment");
    }
    Appointment a=new Appointment();
    a.setPatientId(req.patientId); a.setDoctorId(req.doctorId); a.setScheduledAt(req.scheduledAt);
    a.setDurationMinutes(req.durationMinutes!=null?req.durationMinutes:30); a.setReason(req.reason); a.setCreatedByEmail(auth.getName());
    Appointment saved = repo.save(a);
    try {
      Map<String,Object> payload=new HashMap<>(); payload.put("type","APPOINTMENT_BOOKED");
      payload.put("appointmentId", saved.getId()); payload.put("patientId", saved.getPatientId());
      payload.put("doctorId", saved.getDoctorId()); payload.put("scheduledAt", saved.getScheduledAt().toString());
      payload.put("createdBy", saved.getCreatedByEmail());
      org.springframework.http.HttpHeaders h=new org.springframework.http.HttpHeaders(); h.setContentType(MediaType.APPLICATION_JSON);
      new RestTemplate().postForEntity("http://localhost:8084/api/notify", new HttpEntity<>(payload,h), Map.class);
    } catch(Exception ignore){}
    return saved;
  }
  @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void cancel(@PathVariable Long id){ repo.deleteById(id); }
}
