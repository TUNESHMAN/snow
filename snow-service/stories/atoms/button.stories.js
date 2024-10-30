import '../../stateless/src/public/components/atoms/button'; // Ensure the component is imported

export default {
  title: 'Components/Button',
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'danger'],
    },
    slotContent: {
      control: 'text',
      defaultValue: 'Click me',
    },
  },
};

const Template = ({ variant, slotContent }) => {
  const button = document.createElement('my-button');
  button.setAttribute('variant', variant);
  button.innerHTML = slotContent;
  return button;
};

export const Primary = Template.bind({});
Primary.args = {
  variant: 'primary',
  slotContent: 'Primary Button',
};

export const Secondary = Template.bind({});
Secondary.args = {
  variant: 'secondary',
  slotContent: 'Secondary Button',
};

export const Danger = Template.bind({});
Danger.args = {
  variant: 'danger',
  slotContent: 'Danger Button',
};
