export const reportTemplate = (name: string, content: string): string => {
  return `<html>
  <head><style>
  p,ul{font-size: 16px; font-family: Inter, sans-serif;}
  h1{font-size: 24px; padding-top: 9px; font-family: Inter, sans-serif;}
  h2{font-size: 22px; padding-top: 9px; font-family: Inter, sans-serif;}
  h3{font-size: 20px; padding-top: 9px; font-family: Inter, sans-serif;}
  h4{font-size: 16px; padding-top: 9px; font-family: Inter, sans-serif;}
  </style></head>
  <body style="font-family: Inter;">
  <p>Dear <span><strong>${name}</strong>,</span></p>

  <p>${content}</p>

  <hr style="margin:45px0;border:none;border-top:1px solid #000;width:75px;" />

  <!-- Add a hyperlink here -->
  <p>
    <a href="https://forms.office.com/e/Xta7WR5XgT" style="color: #1A6ECE; text-decoration: underline;">
      Share your feedback >
    </a>
  </p>

  </body>
  </html>`;
};
