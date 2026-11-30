import { CLASS_OPTIONS, GENDERS, GUARDIAN_RELATIONS } from "@/lib/application-fields";
import { JOIN_SOURCES } from "@/lib/join-source";

// 입단 신청서 입력값 읽기·검사 (보호자 신청 · 관리자 대신 수정 공통)
function text(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

export type ApplicationFields = {
  child_name: string;
  child_birthdate: string;
  guardian_name: string;
  guardian_relation: string;
  guardian_phone: string;
  school: string;
  gender: string;
  desired_class: string;
  neighborhood: string;
  referrer: string | null;
  notes: string | null;
  join_source: string;
  join_source_detail: string | null;
};

export function readApplicationFields(formData: FormData): { error: string } | { values: ApplicationFields } {
  const childName = text(formData, "child_name", 50);
  const birthdate = text(formData, "child_birthdate", 10);
  if (!childName || !birthdate) return { error: "단원 이름과 생년월일은 필수입니다." };
  const birth = new Date(`${birthdate}T00:00:00+09:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdate) || Number.isNaN(birth.getTime()) || birth > new Date()) {
    return { error: "생년월일을 올바르게 입력해 주세요." };
  }

  const guardianName = text(formData, "guardian_name", 50);
  const guardianRelation = String(formData.get("guardian_relation") ?? "");
  const guardianRelationDetail = text(formData, "guardian_relation_detail", 20);
  const guardianPhone = text(formData, "guardian_phone", 20);
  if (!guardianName) return { error: "보호자 이름을 입력해 주세요." };
  if (!(GUARDIAN_RELATIONS as readonly string[]).includes(guardianRelation)) return { error: "단원과의 관계를 선택해 주세요." };
  const relation = guardianRelation === "기타" ? guardianRelationDetail : guardianRelation;
  if (!relation) return { error: "단원과의 관계를 입력해 주세요." };
  if (!guardianPhone || !/^[0-9-]{9,20}$/.test(guardianPhone)) return { error: "보호자 연락처는 숫자와 '-'만 사용해 입력해 주세요." };

  const gender = String(formData.get("gender") ?? "");
  if (!(GENDERS as readonly string[]).includes(gender)) return { error: "성별을 선택해 주세요." };
  const desiredClass = String(formData.get("desired_class") ?? "");
  if (!CLASS_OPTIONS.some((c) => c.name === desiredClass)) return { error: "원하는 반을 선택해 주세요." };
  const school = text(formData, "school", 100);
  if (!school) return { error: "소속 기관(학교·유치원)을 입력해 주세요." };
  const neighborhood = text(formData, "neighborhood", 50);
  if (!neighborhood) return { error: "사는 동을 입력해 주세요." };
  const joinSource = String(formData.get("join_source") ?? "");
  if (!(JOIN_SOURCES as readonly string[]).includes(joinSource)) return { error: "가입경로를 선택해 주세요." };

  return {
    values: {
      child_name: childName,
      child_birthdate: birthdate,
      guardian_name: guardianName,
      guardian_relation: relation,
      guardian_phone: guardianPhone,
      school,
      gender,
      desired_class: desiredClass,
      neighborhood,
      referrer: text(formData, "referrer", 100),
      notes: text(formData, "notes", 2000),
      join_source: joinSource,
      join_source_detail: joinSource === "기타" ? text(formData, "join_source_detail", 100) : null,
    },
  };
}
