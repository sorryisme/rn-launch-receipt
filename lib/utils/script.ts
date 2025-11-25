const google_script = `Extract the store name (상호명), the payment amount, and the payment date from the content and provide them.

Return them in an array, ensuring that the output can be parsed as valid JSON.

If there are duplicates within the same array, remove them.

Use the following variable names:

payment_amounts (for the payment amount),

store_names (for the store name),

payment_dates (for the payment date).

For the payment amount:

Insert commas every three digits (e.g., 1,000 or 12,345).

It should only consist of numbers and commas.

For the payment date:

Use the format YYYY-MM-DD.

It should be a string.`;

export default google_script;

// 아래는 한글 버전
`
내용에서 가게명(상호명), 결제금액, 결제일자 추출해서 전달해줘 

- 만약 가게명(상호명), 결제 금액, 결제일자는 배열로 전달해줘 반드시 json으로 parse 될수 있도록 해줘 
- 같은 배열안에서 중복 데이터가 있으면 제거해줘
- 변수명은 결제금액 payment_amounts , 가게명(상호명) store_names, 결제일자 payment_dates

결제일자 
1. 포맷은 YYYY-MM-DD 이고 문자열이야

금액의 경우 
1. 3자리 단위로 , (컴마)를 찍어주고 숫자와 콤마로만 이뤄지게 해줘
2. 12000이 넘으면 12000으로 고정시켜줘`;
