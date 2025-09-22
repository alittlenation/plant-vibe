package com.plantvibe.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UpdateProfileRequest {
    @NotBlank(message = "비밀번호는 필수입니다")
    @Size(max = 10, message = "비밀번호는 10자를 넘을 수 없습니다")
    private String password;
    
    @NotBlank(message = "별명은 필수입니다")
    @Size(max = 10, message = "별명은 10자를 넘을 수 없습니다")
    private String nickname;
    
    // Constructors
    public UpdateProfileRequest() {}
    
    public UpdateProfileRequest(String password, String nickname) {
        this.password = password;
        this.nickname = nickname;
    }
    
    // Getters and Setters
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


