package com.plantvibe.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {
    @NotBlank(message = "아이디는 필수입니다")
    @Size(max = 10, message = "아이디는 10자를 넘을 수 없습니다")
    private String username;
    
    @NotBlank(message = "비밀번호는 필수입니다")
    @Size(max = 10, message = "비밀번호는 10자를 넘을 수 없습니다")
    private String password;
    
    @NotBlank(message = "별명은 필수입니다")
    @Size(max = 10, message = "별명은 10자를 넘을 수 없습니다")
    private String nickname;
    
    // Constructors
    public RegisterRequest() {}
    
    public RegisterRequest(String username, String password, String nickname) {
        this.username = username;
        this.password = password;
        this.nickname = nickname;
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
    
    public String getNickname() {
        return nickname;
    }
    
    public void setNickname(String nickname) {
        this.nickname = nickname;
    }
}


