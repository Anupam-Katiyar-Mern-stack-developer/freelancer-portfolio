import * as service from "../../services/contact.service.js";
import createApiThunk from "./createApiThunk.js";

export const submitContact = createApiThunk("contact/submitContact", service.submitContact);
export const fetchContacts = createApiThunk("contact/fetchContacts", service.fetchContacts);
export const fetchContact = createApiThunk("contact/fetchContact", service.fetchContact);
export const createContact = createApiThunk("contact/createContact", service.createContact);
export const updateContact = createApiThunk("contact/updateContact", service.updateContact);
export const deleteContact = createApiThunk("contact/deleteContact", service.deleteContact);
export const saveContact = createApiThunk("contact/saveContact", service.saveContact);
