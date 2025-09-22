package com.plantvibe.controller;

import com.plantvibe.dto.AuthResponse;
import com.plantvibe.dto.LoginRequest;
import com.plantvibe.dto.RegisterRequest;
import com.plantvibe.dto.UpdateProfileRequest;
import com.plantvibe.entity.User;
import com.plantvibe.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {
    
    @Autowired
    private UserRepository userRepository;
    
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        // 아이디 중복 확인
        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest()
                .body(new AuthResponse(false, "이미 사용 중인 아이디입니다"));
        }
        
        // 새 사용자 생성
        User user = new User(request.getUsername(), request.getPassword(), request.getNickname());
        userRepository.save(user);
        
        return ResponseEntity.ok(new AuthResponse(true, "회원가입이 완료되었습니다", user.getNickname(), user.getId()));
    }
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername()).orElse(null);
        
        if (user == null || !user.getPassword().equals(request.getPassword())) {
            return ResponseEntity.badRequest()
                .body(new AuthResponse(false, "아이디 또는 비밀번호가 올바르지 않습니다"));
        }
        
        return ResponseEntity.ok(new AuthResponse(true, "로그인 성공", user.getNickname(), user.getId()));
    }
    
    @PutMapping("/profile/{userId}")
    public ResponseEntity<AuthResponse> updateProfile(@PathVariable Long userId, @RequestBody UpdateProfileRequest request) {
        User user = userRepository.findById(userId).orElse(null);
        
        if (user == null) {
            return ResponseEntity.badRequest()
                .body(new AuthResponse(false, "사용자를 찾을 수 없습니다"));
        }
        
        // 비밀번호가 제공된 경우에만 업데이트
        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(request.getPassword());
        }
        
        // 별명이 제공된 경우에만 업데이트
        if (request.getNickname() != null && !request.getNickname().trim().isEmpty()) {
            user.setNickname(request.getNickname());
        }
        
        userRepository.save(user);
        
        return ResponseEntity.ok(new AuthResponse(true, "정보가 수정되었습니다", user.getNickname(), user.getId()));
    }
}
