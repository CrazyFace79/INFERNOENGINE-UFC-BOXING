/**
 * @fileoverview Helper functions for interacting with browser localStorage.
 */

import { STORAGE_KEYS } from '@/config/constants';

/**
 * Saves an item to localStorage.
 * Automatically serializes the value to JSON.
 * @param {string} key - The key to save the item under.
 * @param {any} value - The value to save.
 */
export const saveToLocalStorage = (key, value) => {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error(`Error saving to localStorage for key "${key}":`, error);
  }
};

/**
 * Retrieves an item from localStorage.
 * Automatically deserializes the value from JSON.
 * @param {string} key - The key of the item to retrieve.
 * @param {any} [defaultValue=null] - The default value to return if the key doesn't exist.
 * @returns {any} The retrieved value or the default value.
 */
export const getFromLocalStorage = (key, defaultValue = null) => {
  try {
    const serializedValue = localStorage.getItem(key);
    if (serializedValue === null) {
      return defaultValue;
    }
    return JSON.parse(serializedValue);
  } catch (error) {
    console.error(`Error reading from localStorage for key "${key}":`, error);
    return defaultValue;
  }
};

/**
 * Removes an item from localStorage.
 * @param {string} key - The key of the item to remove.
 */
export const removeFromLocalStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing from localStorage for key "${key}":`, error);
  }
};

// Example usage with pre-defined keys
export const saveUserSettings = (settings) => saveToLocalStorage(STORAGE_KEYS.USER_SETTINGS, settings);
export const loadUserSettings = (defaultSettings) => getFromLocalStorage(STORAGE_KEYS.USER_SETTINGS, defaultSettings);