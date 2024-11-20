export const reportTemplate = (name: string, content: string): string => {
  return `<html>
  <body style="font-family: Inter;">
  <p style="font-size: 16px; font-family: Inter, sans-serif;">Dear <span><strong>${name}</strong>,</span></p>

  <p style="font-size: 16px; font-family: Inter, sans-serif;">${content}</p>

  <hr style="margin: 45px 0; border: none; border-top: 1px solid #000; width: 75px;" />

  <!-- Add a hyperlink here -->
  <p style="font-size: 16px; font-family: Inter, sans-serif;">
    <a href="https://www.google.com" style="color: #1A6ECE; text-decoration: underline;">
      Share your feedback >
    </a>
  </p>

  </body>
  </html>`;
};
