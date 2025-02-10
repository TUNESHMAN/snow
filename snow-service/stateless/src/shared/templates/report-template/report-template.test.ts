import { reportTemplate } from './report-template';

describe('report template', () => {
  it('should create the correct template with name and content', () => {
    // arrange
    const name = 'Report User';
    const content = 'Returned generated content';

    // act
    const result = reportTemplate(name, content);

    // assert
    expect(result).toMatchSnapshot();
  });
});
