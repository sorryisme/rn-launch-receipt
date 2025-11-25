import CustomError from "./CustomError";

class AuthCustomError extends CustomError {
  constructor(message: string) {
    super(message); // Error 클래스의 생성자 호출 (message 설정)
    this.name = 'Auth Error';
  }
}

export default AuthCustomError;
