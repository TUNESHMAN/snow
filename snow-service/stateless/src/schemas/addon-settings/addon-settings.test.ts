import { AddonSettings } from '@dto/addon-settings';
import { schemaValidator } from '@shared';
import { schema } from './addon-settings';

let addonSettings: AddonSettings = {
  clientKey: 'd5d259dd-8315-4553-b34b-abc60bae61cc',
  key: 'clientInfo',
  createdAt: 1729162212437,
  val: '{"key":"SNOW-develop","clientKey":"d5d259dd-8315-4553-b34b-abc60bae61cc"}',
};

describe('addon-settings-schema', () => {
  it('should validate correctly with a correct object', () => {
    expect(() => schemaValidator(schema, addonSettings)).not.toThrow();
  });

  it('should throw an error if we have over posted properties', () => {
    // arrange
    const badBody = {
      ...addonSettings,
      extraProp: 'extra-prop',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the clientKey is not in the correct format', () => {
    // arrange
    const badBody = {
      ...addonSettings,
      key: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the key is not in the correct format', () => {
    // arrange
    const badBody = {
      ...addonSettings,
      key: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the val is not in the correct format', () => {
    // arrange
    const badBody = {
      ...addonSettings,
      val: 6,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the createdAt date is not in the correct format', () => {
    // arrange
    const badBody = {
      ...addonSettings,
      created: '10-10-2024',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });
});
