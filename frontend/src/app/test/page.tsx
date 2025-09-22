export default function TestPage() {
  return (
    <div className="min-h-screen bg-red-500 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-4xl font-bold text-blue-600 mb-4">
          CSS 테스트
        </h1>
        <p className="text-gray-700 text-lg">
          이 텍스트가 파란색으로 보이고, 배경이 빨간색이면 CSS가 정상 작동합니다.
        </p>
        <button className="mt-4 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded">
          테스트 버튼
        </button>
      </div>
    </div>
  );
}





