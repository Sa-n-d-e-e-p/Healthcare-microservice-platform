package com.health.profile.api;
import com.health.profile.model.Patient; import com.health.profile.model.Doctor;
import com.health.profile.repo.PatientRepository; import com.health.profile.repo.DoctorRepository;
import org.springframework.http.HttpStatus; import org.springframework.web.bind.annotation.*; import java.util.List; import java.util.Map;
@RestController @RequestMapping("/api/profiles")
public class ProfileController {
  private final PatientRepository patients; private final DoctorRepository doctors;
  public ProfileController(PatientRepository p, DoctorRepository d){ this.patients=p; this.doctors=d; }
  @GetMapping("/patients") public List<Patient> allPatients(){ return patients.findAll(); }
  @PostMapping("/patients") @ResponseStatus(HttpStatus.CREATED) public Patient createPatient(@RequestBody Patient p){ return patients.save(p); }
  @GetMapping("/doctors") public List<Doctor> allDoctors(){ return doctors.findAll(); }
  @PostMapping("/doctors") @ResponseStatus(HttpStatus.CREATED) public Doctor createDoctor(@RequestBody Doctor d){ return doctors.save(d); }
  @GetMapping("/doctors/by-email/{email}")
  public Map<String,Object> doctorByEmail(@PathVariable String email){
    var d = doctors.findByEmail(email).orElseThrow(()-> new org.springframework.web.server.ResponseStatusException(HttpStatus.NOT_FOUND));
    return Map.of("id", d.getId(), "firstName", d.getFirstName(), "lastName", d.getLastName(), "email", d.getEmail());
  }
}
