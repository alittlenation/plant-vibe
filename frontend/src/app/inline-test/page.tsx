export default function InlineTestPage() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: 'red', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center' 
    }}>
      <div style={{ 
        backgroundColor: 'white', 
        padding: '32px', 
        borderRadius: '8px', 
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
      }}>
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: 'bold', 
          color: 'blue', 
          marginBottom: '16px' 
        }}>
          인라인 CSS 테스트
        </h1>
        <p style={{ color: 'gray', fontSize: '1.125rem' }}>
          이 텍스트가 파란색으로 보이고, 배경이 빨간색이면 기본 CSS는 작동합니다.
        </p>
        <button style={{ 
          marginTop: '16px', 
          backgroundColor: 'green', 
          color: 'white', 
          padding: '8px 16px', 
          borderRadius: '4px',
          border: 'none',
          cursor: 'pointer'
        }}>
          테스트 버튼
        </button>
      </div>
    </div>
  );
}





