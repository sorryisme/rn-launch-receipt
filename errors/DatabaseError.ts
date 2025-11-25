import CustomError from "./CustomError";

class DatabaseError extends CustomError {
  constructor(message: string) {
    super(message); // Error 클래스의 생성자 호출 (message 설정)
    this.name = 'DB Error'; // 에러 이름 설정 (생략하면 기본적으로 'Error')
  }
}

export default DatabaseError;
