import { recordId, recordSchemas, validatePatch } from "../utils/validateRecord.js";
import { getContactsService, getContactService, updateContactService, deleteContactService } from "../services/contact.service.js";
import { createContactService } from "../services/contact.service.js";

export const createContactController = async (req, res, next) => {
  try {
    const { name, businessName, email, phone, projectType, message } = req.body || {};

    if ([name, email, message].some(value => typeof value !== "string" || !value.trim())) {
      return res.status(400).json({ message: "Name, email and message are required" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "A valid email address is required" });
    }

    if ([businessName, phone, projectType].some(value => value !== undefined && typeof value !== "string")) {
      return res.status(400).json({ message: "Business name, phone and project type must be strings" });
    }

    const contact = await createContactService({
      name: name.trim(),
      businessName: businessName?.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim(),
      projectType: projectType?.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      message: "Your enquiry has been received successfully",
      projectRef: `CONTACT-${contact._id}`,
      contact,
    });
  } catch (error) {
    return next(error);
  }
};

export const getContactsController = async (req, res, next) => {
  try {
    const items = await getContactsService();
    return res.status(200).json({ items });
  } catch (error) { return next(error); }
};

export const getContactController = async (req, res, next) => {
  try {
    const contact = await getContactService(recordId(req.params.id));
    if (!contact) return res.status(404).json({ message: "Contact not found" });
    return res.status(200).json({ contact });
  } catch (error) { return next(error); }
};

export const updateContactController = async (req, res, next) => {
  try {
    const id = recordId(req.params.id);
    const data = validatePatch(req.body, recordSchemas.contacts);
    const contact = await updateContactService(id, data);
    if (!contact) return res.status(404).json({ message: "Contact not found" });
    return res.status(200).json({ message: "Contact updated successfully", contact });
  } catch (error) { return next(error); }
};

export const deleteContactController = async (req, res, next) => {
  try {
    const contact = await deleteContactService(recordId(req.params.id));
    if (!contact) return res.status(404).json({ message: "Contact not found" });
    return res.status(200).json({ message: "Contact deleted successfully", id: contact._id });
  } catch (error) { return next(error); }
};
