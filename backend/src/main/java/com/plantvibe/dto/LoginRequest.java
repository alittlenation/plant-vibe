package com.plantvibe.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class LoginRequest {
    @NotBlank(message = "아이디는 필수입니다")
    @Size(max = 10, message = "아이디는 10자를 넘을 수 없습니다")
    private String username;
    
    @NotBlank(message = "비밀번호는 필수입니다")
    @Size(max = 10, message = "비밀번호는 10자를 넘을 수 없습니다")
    private String password;
    
    // Constructors
    public LoginRequest() {}
    
    public LoginRequest(String username, String password) {
        this.username = username;
        this.password = password;
    }
    
    // Getters and Setters
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
}


