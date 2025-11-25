/**
 * 커스텀 에러 최상위 클래스
 * Sentry에서 instanceOf 기반으로 에러 캡쳐링 분기하기 때문에
 * 커스텀 에러의 경우 extends CustomError을 권고
 * 그렇지 않으면 두 번 Sentry에서 호출됨 => 기본 정책은 개별 호출함수에서 Sentry.capture를 수행할 것!
 */
class CustomError extends Error {
  constructor(message: string) {
    super(message); // Error 클래스의 생성자 호출 (message 설정)
    this.name = 'Custom Error';
  }
}

export default CustomError;
