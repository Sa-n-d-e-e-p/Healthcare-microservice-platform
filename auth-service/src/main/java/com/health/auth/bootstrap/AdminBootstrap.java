package com.health.auth.bootstrap;
import com.health.auth.user.User;
import com.health.auth.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
@Component
public class AdminBootstrap implements CommandLineRunner {
  private final UserRepository users; private final PasswordEncoder enc;
  @Value("${app.admin.email}") String adminEmail;
  @Value("${app.admin.password}") String adminPassword;
  public AdminBootstrap(UserRepository u, PasswordEncoder e){ this.users=u; this.enc=e; }
  @Override public void run(String... args){
    users.findByEmail(adminEmail).ifPresentOrElse(u->{}, ()->{
      User u=new User(); u.setEmail(adminEmail); u.setPasswordHash(enc.encode(adminPassword)); u.setRole("ADMIN"); users.save(u);
    });
  }
}
